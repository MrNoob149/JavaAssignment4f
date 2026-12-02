const apiBaseUrl = 'http://127.0.0.1:3000/api/v1';
const searchForm = document.querySelector('#restaurant-search-form');
const searchInput = document.querySelector('#restaurant-search');
const restaurantSelect = document.querySelector('#restaurant-select');
const menuTypeSelect = document.querySelector('#menu-type');
const loadMenuButton = document.querySelector('#load-menu');
const statusMessage = document.querySelector('#status');
const menuOutput = document.querySelector('#menu-output');

const setStatus = (message) => {
  statusMessage.textContent = message;
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error?.message || `Request failed: ${response.status}`);
  }

  return body;
};

const loadRestaurants = async (query = '') => {
  restaurantSelect.disabled = true;
  menuTypeSelect.disabled = true;
  loadMenuButton.disabled = true;
  restaurantSelect.replaceChildren();
  menuOutput.replaceChildren();
  setStatus('Loading restaurants...');

  try {
    const url = new URL(`${apiBaseUrl}/restaurants`);
    if (query.trim()) {
      url.searchParams.set('q', query.trim());
    }

    const { data } = await fetchJson(url);
    if (!data.length) {
      setStatus('No restaurants found. Try a different search.');
      return;
    }

    for (const restaurant of data) {
      const option = document.createElement('option');
      option.value = restaurant.restaurant_id;
      option.textContent = [
        restaurant.name || 'Unnamed restaurant',
        [restaurant.city, restaurant.state_code].filter(Boolean).join(', '),
      ].filter(Boolean).join(' — ');
      restaurantSelect.append(option);
    }

    restaurantSelect.disabled = false;
    menuTypeSelect.disabled = false;
    loadMenuButton.disabled = false;
    setStatus(`${data.length} restaurant${data.length === 1 ? '' : 's'} found. Select one and choose a menu.`);
  } catch (error) {
    setStatus(`Could not load restaurants: ${error.message}`);
  }
};

const renderMenu = (menus) => {
  menuOutput.replaceChildren();

  for (const menu of menus) {
    const menuSection = document.createElement('section');
    const menuHeading = document.createElement('h2');
    menuHeading.textContent = menu.name || 'Menu';
    menuSection.append(menuHeading);

    for (const section of menu.sections) {
      const sectionHeading = document.createElement('h3');
      sectionHeading.textContent = section.name || 'Other items';
      menuSection.append(sectionHeading);

      const itemList = document.createElement('ul');
      for (const item of section.items) {
        const listItem = document.createElement('li');
        const name = document.createElement('strong');
        name.textContent = item.name || 'Unnamed item';

        const price = document.createElement('span');
        price.textContent = item.price == null
          ? ' — Price not listed'
          : ` — ${new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: item.currency || 'USD',
          }).format(item.price)}`;

        listItem.append(name, price);
        if (item.out_of_stock) {
          const availability = document.createElement('span');
          availability.textContent = ' — Out of stock';
          listItem.append(availability);
        }

        if (item.description) {
          const description = document.createElement('div');
          description.textContent = item.description;
          listItem.append(description);
        }

        itemList.append(listItem);
      }

      menuSection.append(itemList);
    }

    menuOutput.append(menuSection);
  }
};

const loadSelectedMenu = async () => {
  const restaurantId = restaurantSelect.value;
  const menuType = menuTypeSelect.value;
  if (!restaurantId) {
    setStatus('Select a restaurant first.');
    return;
  }

  loadMenuButton.disabled = true;
  menuOutput.replaceChildren();
  setStatus(`Loading ${menuType === 'normal' ? 'all' : menuType} menus...`);

  try {
    const url = `${apiBaseUrl}/restaurants/${encodeURIComponent(restaurantId)}/menu`;
    const { menus = [] } = await fetchJson(url);
    const matchingMenus = menuType === 'normal'
      ? menus
      : menus.filter((menu) => (menu.name || '').toLowerCase().includes(menuType));

    if (!matchingMenus.length) {
      if (menuType === 'normal') {
        setStatus('No menus found for this restaurant.');
        return;
      }

      const availableMenus = menus.map((menu) => menu.name || 'Unnamed menu').join(', ');
      setStatus(
        `No ${menuType} menu found for this restaurant. Available menus: ${availableMenus || 'none'}.`,
      );
      return;
    }

    renderMenu(matchingMenus);
    const menuLabel = menuType === 'normal' ? 'menu' : `${menuType} menu`;
    setStatus(`Showing ${matchingMenus.length} ${menuLabel}${matchingMenus.length === 1 ? '' : 's'}.`);
  } catch (error) {
    setStatus(`Could not load menu: ${error.message}`);
  } finally {
    loadMenuButton.disabled = false;
  }
};

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadRestaurants(searchInput.value);
});
loadMenuButton.addEventListener('click', loadSelectedMenu);
loadRestaurants();
