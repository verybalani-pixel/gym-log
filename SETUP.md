# Set up Gym Log on your iPhone

The app files are complete. Use your Windows laptop to publish them, then open the app on your iPhone. All setup can be done with a web browser.

## 1. Extract the files on Windows

1. Download `Gym-Log.zip` and find it in Downloads.
2. Right-click the ZIP, choose **Extract All**, then click **Extract**.
3. Open the extracted folder. If it contains another folder, open that until you see `index.html` alongside `app.js`, `style.css`, and the `images` folder.

## 2. Create a free GitHub repository

1. Sign in at [GitHub](https://github.com/) or create a free account.
2. Open [New repository](https://github.com/new).
3. Name it **gym-log** and select **Public**.
4. Select **Add a README file** so GitHub creates the `main` branch.
5. Click **Create repository**.

## 3. Upload the app files

1. Open your new repository. On the **Code** tab, choose **Add file → Upload files**.
2. Drag the files from inside the extracted folder into the uploader, including the entire `images` folder. The upload list should contain `index.html` and entries such as `images/Plank.jpg`, with no extra enclosing folder.
3. Set the commit message to **Add Gym Log** and click **Commit changes**. If prompted, commit directly to the `main` branch.
4. Check that `index.html` and the `images` folder are visible directly on the repository’s **Code** tab.

## 4. Turn on GitHub Pages

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose **main** and **/(root)**, then click **Save**.
4. Wait for deployment to finish. You can check its progress under **Actions**. Then return to **Settings → Pages** and click **Visit site**.
5. The address should look like `https://YOUR-GITHUB-USERNAME.github.io/gym-log/`.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 5. Add Gym Log to your iPhone

1. Open your GitHub Pages address in **Safari** on your iPhone.
2. Open **Share**, then tap **Add to Home Screen**. If an **Open as Web App** switch appears, turn it on.
3. Tap **Add**. Open **Gym Log** from your home screen while online so it can download its files for offline use.
4. For a quick check, put the phone in Airplane Mode, reopen Gym Log from the home screen, and check that a starter exercise picture still loads. Turn Airplane Mode back off afterwards.

[Apple’s home-screen installation instructions](https://support.apple.com/guide/iphone/iphea86e5236/ios)

## 6. Log your first workout

1. In **Plan**, tap the muscle groups you want. Tick exercises and use the arrows to change their order.
2. Tap **Save routine** if you want to repeat the same workout. Then tap **Start workout**.
3. In **Workout**, check the exercise picture and tap **How to do it** to show the form instructions. Enter reps, weight in kg, or time in seconds. Use **Start timer** and **Stop timer** to fill in the time. Tap **Log set** after each set.
4. Use **Previous** and **Next** to move between exercises. Tap **Finish workout** to save the session.
5. In **Progress & Admin**, expand a workout in the history or select an exercise to see your recent sessions and heaviest set.

## 7. Maintain your exercises and back up your log

- To add an exercise, open **Progress & Admin → Add exercise**. Enter the name, pick a muscle group, and add instructions and a picture. Use **Edit** to change it later.
- Use **Archive** to remove an exercise from planning while keeping its past workouts. Tap **Restore** to make it selectable again.
- Tap **Export backup** and keep the downloaded JSON in iCloud Drive or another folder you control. Keep backup files out of the public GitHub repository.
- On a replacement phone, install Gym Log, open **Progress & Admin → Restore backup**, choose your backup, and confirm. Restoring replaces the current data.
- Routine, workout and exercise changes are saved in the copy of the app you use. They do not sync between devices. Use the home-screen app consistently, and export a backup before clearing browser data, removing the app, changing its address, or replacing your phone.

## 8. Install a future app update

1. Export a backup first.
2. Open the same repository and use **Add file → Upload files** to upload the updated app files in the same locations. Commit to **main** and wait for Pages to redeploy.
3. Reopen Gym Log online, then close and reopen it again so it can pick up the updated offline files.
4. If you edit the app code yourself, increase the cache version in `sw.js` each time you deploy a change.

Starter photos and exercise instructions are from the [Free Exercise DB](https://github.com/yuhonas/free-exercise-db).
