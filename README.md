# House Price Predictor

A small end-to-end machine learning demo. A web page sends the details of a
house to a FastAPI backend, which uses a trained scikit-learn model to predict
the price. One repository, deployed as one Render web service.

## How it works

```text
Browser                     FastAPI                       Model
(static/)                   (app/)                        (model/model.joblib)
   |                           |                             |
   |-- POST /predict (JSON) -->|                             |
   |                           | check input (schemas.py)    |
   |                           |-- DataFrame with one row -->|
   |                           |                             | scale, encode, Ridge
   |                           |<---------- price -----------|
   |<-- {"predicted_price"} ---|                             |
   |                           |                             |
show result card
```

If the input is invalid, FastAPI returns a 422 error and the model is never called.

| File | Purpose |
| --- | --- |
| `app/main.py` | Loads the model, defines the API, serves the frontend |
| `app/schemas.py` | Defines valid input and output |
| `static/` | The web page: HTML, CSS and JavaScript |
| `model/model.joblib` | The trained model |
| `tests/test_api.py` | API tests |

| Endpoint | Purpose |
| --- | --- |
| `GET /` | The web page |
| `GET /health` | Returns `{"status": "ok"}` |
| `POST /predict` | Takes 7 house features, returns `{"predicted_price": <number>}` |

## Run locally

You need Python 3.9. Run these commands from the project folder.
Windows (cmd):

```cmd
py -3.9 -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Windows (PowerShell):

```powershell
py -3.9 -m venv .venv
Set-ExecutionPolicy -Scope Process RemoteSigned
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If PowerShell blocks the activate script, run
`Set-ExecutionPolicy -Scope Process RemoteSigned` and try again.

macOS or Linux:

```bash
python3.9 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Open <http://127.0.0.1:8000>. FastAPI also creates API docs, where you can try
requests by hand, at <http://127.0.0.1:8000/docs>.

Keep the versions in `requirements.txt` as they are: a saved model may not load
correctly with others. The model was trained with numpy 2.1.3 and joblib 1.6.0. This
project uses numpy 2.0.2 and joblib 1.5.3, which support Python 3.9, and the
predictions were checked to be the same.

## Run the tests

With the virtual environment active:

```bash
python -m pytest
```

## Push to GitHub

Create an empty repository on GitHub, then run these commands with your own URL:

```bash
git init
git add .
git commit -m "House price predictor"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

## Deploy on Render

In the Render dashboard, choose **New > Web Service**, connect the GitHub
repository, and use these settings:

| Setting | Value |
| --- | --- |
| Language | Python 3 |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/health` |

Render reads the Python version from `.python-version`.

On the free plan the server sleeps when nobody is using it, so the first request
after a break can take up to a minute.
