# Vedantu Creative Room

An interactive pixel-art studio for the six-person Vedantu Tamil and Telugu YouTube team. Explore the office, meet the team and discover the camera, coffee machine, lamps and designer’s laptop.

[Watch the one-minute demo](media/demo.mp4) · [Open the original site](https://vedantu-creative-room.cappedflame9.chatgpt.site/)

![The six teammates in the creative studio](docs/assets/room/office.webp)

## Run locally

Open a terminal in the extracted folder containing this README. With Python 3 installed, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

On Windows, use `py` in place of `python3`. Open [localhost:8000](http://127.0.0.1:8000/). Press Ctrl+C in the terminal to stop the server.

The site uses plain HTML, CSS, JavaScript, Canvas and Web Audio. Any static HTTP server works. Opening the HTML file directly can block audio requests. If music starts muted, select **Play sound**. Reduced-motion mode skips the animated introduction and walking loop.

## Save to GitHub

1. Create an empty repository named `vedantu-creative-room`. Leave the README, license and .gitignore options unchecked. Private visibility is a good starting point for an internal demo.
2. Extract the ZIP. Open the folder containing this README, then choose one of the following methods.

### Upload through the browser

In your empty repository, choose **uploading an existing file**. Drag in the contents of the extracted folder. Check that `README.md`, `docs`, `artwork` and `media` appear at the repository root. Include the hidden files if your computer displays them. Commit the upload.

### Push from a terminal

Replace `YOUR-USERNAME` with your GitHub username or organisation. Run these commands from the folder containing this README.

```sh
git init -b main
git add .
git commit -m "Add Vedantu Creative Room"
git remote add origin https://github.com/YOUR-USERNAME/vedantu-creative-room.git
git push -u origin main
```

## Optional hosting

For GitHub Pages, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, then save. Use the URL GitHub displays. Check the intended audience before publishing because the site includes teammate names, portraits and profile links.

For other static hosts, publish the contents of `docs/`. All website assets use relative paths, so hosting under a repository subdirectory works. The site does not need the artwork archive or MP4 at runtime.

## Editing guide

| File or directory | Contents |
| --- | --- |
| [docs/index.html](docs/index.html) | Page structure, control buttons and script order |
| [docs/css](docs/css) | Base styles, mobile layout and profile cards |
| [team.js](docs/js/team.js) | Names, roles, biographies, portraits, LinkedIn and YouTube URLs |
| [intro-audio.js](docs/js/intro-audio.js) | Cloud reveal, music, effects, mute setting and tab visibility |
| [office.js](docs/js/office.js) | Click targets, lamps, rain, camera and steam |
| [walking.js](docs/js/walking.js) | Seats, routes, mouse gestures and side-view steps |
| [scene.js](docs/js/scene.js) | Room layers, idle poses, masking and character rendering |
| [main.js](docs/js/main.js) | Animation loop, responsive sizing and startup |
| [docs/assets](docs/assets) | Web-ready sprites, portraits, backgrounds, audio and cursor |
| [artwork](artwork) | Matching original PNG artwork for future editing |
| [media/demo.mp4](media/demo.mp4) | One-minute 1080p video, compressed for repository storage |

The scripts share the same browser scope. Keep their order in `index.html`. The character order is Rakesh, Kanimozhi, Dani, Arif, Dhanush and Gopikrishnan. Keep portrait order, walking sprite rows and seat coordinates aligned. The office canvas uses a 1670 × 942 coordinate system. The walk sheet uses four 256 × 256 frames per teammate. Export edited PNGs to the matching WebP paths and retain the runtime dimensions and transparency.

## Check after editing

Run `python3 check.py` from this folder to check the local file references. Then open the room, replay the intro, hover over a seated teammate and switch profiles. Try both lamps, the camera and the coffee machine. On mobile, swipe across the room and open the Team menu.

## Credits

Keep the [camera shutter attribution](docs/credits.txt) with the project. The license in that file applies to the shutter audio. No additional license is assigned here to the project code, artwork, music or branding.
