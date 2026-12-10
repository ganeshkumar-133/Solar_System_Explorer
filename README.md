# Solar System Explorer
Streamlit app with a Three.js scene. Three.js r147 is bundled, so no CDN or image files are needed.

## Run (Windows, VS Code)
1. Install Python 3.10 or newer from python.org and tick "Add Python to PATH".
2. Unzip, then in VS Code choose File > Open Folder > Solar_System_Explorer.
3. Open Terminal > New Terminal (PowerShell) and run:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
streamlit run app.py
```
Open http://localhost:8501 if the browser does not open.

## Troubleshooting
- "Running scripts is disabled": run `Set-ExecutionPolicy -Scope Process RemoteSigned`, then activate again.
- `streamlit` not recognised: activate the environment, or use `python -m streamlit run app.py`.
- Port in use: `streamlit run app.py --server.port 8502`.
- Black screen or WebGL message: enable hardware acceleration and update the graphics driver.
- Fullscreen button says "Press F11": the browser blocked it inside the frame.

## Customise
`config.py` sets size scale, distance scale, star and dust counts. `solar_system.py` holds planet data.

## Limits
Sizes, distances and speeds are for clarity, not scale. Planet surfaces are procedural, not photographs.
Python sends data to the scene one way; clicks stay in the browser, so nothing reruns.
NumPy is not used because the animation maths runs in JavaScript.

## Graphics
`frontend/graphics.js` generates surfaces, the animated Sun, atmospheres, the nebula sky and the asteroid belt on the GPU. The Moon orbits Earth.
