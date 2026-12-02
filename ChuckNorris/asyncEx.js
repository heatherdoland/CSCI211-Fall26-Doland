// in lab - add this script in index.html

const JOKE_URL = 'https://api.chucknorris.io/jokes/random?category=dev';

async function loadJoke() {
  console.log("2. sending request");
  const response = await fetch(JOKE_URL);   // pauses here
  const data = await response.json();
  console.log("4. got:", data.value);
}

console.log("1. before");
loadJoke();                  // returns a pending promise right away
console.log("3. after");    // runs while the request is in flight