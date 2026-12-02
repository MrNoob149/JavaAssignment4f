// Node 18+ (built-in fetch). SOUSLAB_API_KEY from your dashboard.
const res = await fetch(
  'https://api.souslab.site/v1/items?q=burrito&city=Austin&state=TX&min_price=0.01&max_price=10&limit=5',
  { headers: { 'dk_live_ax2c3OC7eyp61SxvfquVEA0pEoIh6RIDYYqQpidwCaw': process.env.SOUSLAB_API_KEY } },
);
if (!res.ok) {
  const { error } = await res.json();
  throw new Error(`${res.status} ${error.code}: ${error.message}`);
} else { 
  console.log('Request successful');
}
const { data, next_cursor, total } = await res.json();
console.log(total, data.map((i) => [i.name, i.restaurant_name, i.price]));

const loadRestaurant = async () => {
  const output = document.querySelector('#restaurant');

  try {
    const response = await fetch(res);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    const restaurant = await response.json();
    output.textContent = JSON.stringify(restaurant, null, 2);
  } catch (error) {
    output.textContent = error.message;
  }
};

loadRestaurant();
