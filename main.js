const loadRestaurant = async () => {
  const output = document.querySelector('#restaurant');

  try {
    const response = await fetch('/api/v1/souslab/items');
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    const { data, total } = await response.json();
    output.textContent = `Total: ${total}\n${data
      .map((item) => `${item.name} — ${item.restaurant_name}: $${item.price}`)
      .join('\n')}`;
  } catch (error) {
    output.textContent = error.message;
  }
};

loadRestaurant();
