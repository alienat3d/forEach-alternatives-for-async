// * 1.0 Here we'll talk about why method "forEach" isn't a good choice in most situations and what are the good alternatives.

const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const initApp = async () => {
  // useForEach(ids);
  // getPostsSerialized(ids);
  // getPostsConcurrently(ids);
  getPostsSerializedWithReduce(ids);
};

document.addEventListener('DOMContentLoaded', initApp);

// 1.1 The problem with "forEach" that it allows us to loop through something but it doesn't return anything. And that immediately makes it less useful than the other higher order functions like "map" that do return something like a new array. But let's focus here why using it with async & await is no good.

// 1.2 So, let's write in another async function with an API-request using fetch method. We just put it in one line, what is often being written as "const result = fetch(...)..." etc. And we wrote that getPost async function to show why using forEach method here is a bad idea.

const getPost = async (id) => {
  return await (
    await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`)
  ).json();
};

// 1.3 We'll add an "async" inside of forEach before parameters of the callback function, because it's where it should be if we want to use async inside of forEach. Then we'll try to get data by calling with "await" getPost async function. And then we'll see a problem, as we'll run it in a browser, that forEach isn't waiting on any Promise to fulfill at all. It's just rocketing through that information, so we're not getting this back in the order we requested it. It's not a synchronous order as far as our array is concerned.

/* const useForEach = (ids) => {
  ids.forEach(async (id) => {
    const data = await getPost(id);
    console.log(data);
  });
	console.log("I'm not waiting"); // appears on the very top of console, even if we try to use async...await construction here
}; */

// 1.4 Let's look on good alternatives now to replace this above. First of all we could use a traditional "for"-loop. And we can await getPost function inside of this loop, we can log the data and there is no separate function for-loop is just a part of the getPostsSerialized function. So that's why we call it "serialized" it should keep it in the post order id 1 through 10 and then throwing a console.log with a string at the end.

const getPostsSerialized = async (ids) => {
  /* for (let i = 0; i < ids.length; i++) {
    const data = await getPost(ids[i]);
    console.log(data);
  }; */
  // 1.5 Now, although an old good for-loop works well, in a modern JavaScript we have a better solution. This one I'd pick if I was looking for simple solution.
  for (const id of ids) {
    const data = await getPost(id);
    console.log(data);
  }
  console.log("I'll wait on you");
};

// 1.6.0 Let's look for more solutions we could use. So far we were focused on solutions that would keep the posts serialized that is delivering them back in the order that we kind of feed the function 1 through 10. However, if that is not such a concern, let's have a look on this another solution here. We also getting something back from a Promise.all here as a matter of fact and we're using a higher order function "map". What happens here is that "map" returns an array, or better said we get an array of Promises to resolve and that's how we resolve them all at once (notice we don't have the "await" in front of "getPost"). And we'll also get "I'll wait on you" string in the end, because unlike "forEach" "map" is returning something and then it's being resolved the console.log in the end.
// ? 1.6.1.0 Apparently they're in order right now, but it's not guaranteed to be that way. We won't necessarily get them back in that same order by using this solution. But this solution is faster than previous one, you have to keep in mind, if the serial order isn't as important.

const getPostsConcurrently = async (ids) => {
  // const posts = await Promise.all(ids.map(async (id) => getPost(id)));

  // 1.6.1.1 However, need to remember also that with "Promise.all" it will be the rule "if one Promise fails — they'll all fail". What you need to do if you wanted to check the status allowing some to fail and some not to fail and still get something back you would use "Promise.allSettled"
  const posts = await Promise.allSettled(ids.map(async (id) => getPost(id)));
  console.log(posts);
  console.log("I'll wait on you");
};

// 1.7.0 Let's have a look at another serialized solution for those who are not very used to a higher order functions, you could go for "reduce" function. And we'll use "reduce" a little different, than it's usually used and use it with "await" because it returns a value. Then we'll use "async...await" inside of "reduce", where "await" stands in front of accumulator and what that does, it waits for the previous item to complete. So, instead of accumulating numbers like we usually do with an array of numbers and it totaled up a numbers. This is essentially waiting for the previous Promise to resolve. Then after that get the next item with "await getPost(id)". Then we'll log an individual post, one at time, as it goes through the loop. As the initial value parameter we'll set "Promise.resolve()".
// 1.7.1 Let's break it down again what it does exactly. If we comment "await acc" then the serialized order breaks completely and more on that, "I'll wait on you" string will appear somewhere in the middle and not at the end, as it supposed. So what is happening is that script passing an unresolved Promise to the accumulator and then it's going ahead resolving and completing it. So, what's with the "Promise.resolve()" as the second parameter of "reduce" here? If we'll remove it, the order looks good, but we won't see the first item then, as this is the initial value and we need it to get our first value back, which is in this case first item. Okay, I think it's obvious enough what does "await getPost(id)" here, but why do we need another "await" in front of "reduce". And the answer is: to make something after "reduce" will return something. Otherwise "I'll wait on you" will jump up to the first place. So we need to have two of the "await" to keep that tasks order inside the main function.
// ? 1.7.2 This might actually be a preferred way of getting serialized results from "async...await" when you pass in an array. And many people do prefer this way because really it doesn't require as much code in a polyfill as the "for of" example above. However, the "for of" example is simpler for developer to write and to read though.

const getPostsSerializedWithReduce = async (ids) => {
  await ids.reduce(async (acc, id) => {
    await acc;
    const post = await getPost(id);
    console.log(post);
  }, Promise.resolve());
  console.log("I'll wait on you");
};
