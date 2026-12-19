# Try Vidara in two minutes

Follow the [setup instructions](../README.md#setup-and-installation) and start Vidara with `npm run dev`. The sample catalog works without a YouTube API key. Use a new test account for this walkthrough.

1. **Browse as a guest.** Open [Home](http://localhost:5173). You can browse trending videos and search before signing in.
2. **Choose your own topics.** Open [Register](http://localhost:5173/register), fill in the account details, and paste `Anime, Cricket, Programming` into the interests field. Check that three topics appear, then create the account.
3. **Change the list.** In [Profile](http://localhost:5173/profile), remove Cricket with the × button. Type `Street photography`, press Enter, and choose **Save Changes**. Reload the page. The three topics should now be Anime, Programming, and Street photography.
4. **Save a video.** Search for `programming` and open a result. Select **Save**, then check [Saved](http://localhost:5173/saved). Reopen the video from that list.
5. **Check watch history.** Play long enough to advance at least 1%, then pause. Open [History](http://localhost:5173/history) and check the video appears once. Return to [Home](http://localhost:5173) for the updated recommendations.

Embedded playback and progress reporting depend on YouTube. If the player is unavailable, `npm test` exercises history updates and recommendation filtering with a temporary MongoDB database.

[View screenshots](../README.md#screenshots-and-demo) · [Read the Code0 development notes](../README.md#code0-development-activities)
