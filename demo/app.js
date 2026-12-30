const jokes = ['works on my machine', 'it was DNS', 'just restart it']

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

console.log(pick(jokes)
