// get the elements
const jokeDisplay = document.querySelector("#joke-display");
const getJokeBtn = document.querySelector("#get-joke-btn");

getJokeBtn.addEventListener("click", getJoke);

//API Request
async function getJoke() {
  const url = "https://api.chucknorris.io/jokes/random?category=dev";
  try {

    //make request
    const response = await fetch(url);
    if(!response.ok){
      throw new Error("Failed to fetch the joke");
    }
    
    //parse and display
    const data = await response.json();
    jokeDisplay.innerHTML = `<p>${data.value}</p>`
    
  } catch (error) {
    jokeDisplay.innerHTML = `<p>Oops! Something went wrong. Please try again</p>`;
    console.error("Error fetching joke", error);    
  }
}
