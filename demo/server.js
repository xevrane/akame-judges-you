const users = { xevrane: { followers: 3 } }

function followers(name) {
  return users[name].followers
}

console.log('followers:', followers('akame'))
