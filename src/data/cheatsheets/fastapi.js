const fastapi = {
  id: 'fastapi', title: 'FastAPI', color: 'emerald',
  category: 'Backend',
  description: 'Routes, validation, dependencies, auth, databases, testing and deployment',
  sections: [
    {
      title: 'Getting Started',
      items: [
        { label: 'Smallest app', language: 'python', code: `# pip install "fastapi[standard]"\nfrom fastapi import FastAPI\n\napp = FastAPI(title="Shop")\n\n@app.get("/")\nasync def home():\n    return {"hello": "world"}` },
        { label: 'Run it', language: 'bash', code: `fastapi dev main.py          # reloads when you save\nfastapi run main.py          # production\nuvicorn main:app --reload    # the same, by hand\n# Docs you can click:  http://localhost:8000/docs` },
        { label: 'async def or def?', language: 'text', code: `async def   when you await things: httpx, asyncpg, async SQLAlchemy\ndef         for ordinary blocking code: FastAPI runs it in a thread\nNever call blocking code (requests, time.sleep) inside async def: it stops everyone` },
      ]
    },
    {
      title: 'Input',
      items: [
        { label: 'Path and query parameters', language: 'python', code: `from typing import Annotated\nfrom fastapi import Path, Query\n\n@app.get("/items/{item_id}")\nasync def read_item(\n    item_id: Annotated[int, Path(ge=1)],\n    q: Annotated[str | None, Query(max_length=50)] = None,\n    tags: Annotated[list[str], Query()] = [],\n    limit: int = 20,\n):\n    return {"id": item_id, "q": q, "tags": tags, "limit": limit}`, note: 'Bad input gets a 422 response with a clear message, automatically.' },
        { label: 'Request body', language: 'python', code: `from pydantic import BaseModel, EmailStr, Field, field_validator\n\nclass UserIn(BaseModel):\n    email: EmailStr\n    age: int = Field(ge=18, le=120)\n    name: str = Field(min_length=1, max_length=80)\n\n    @field_validator("name")\n    @classmethod\n    def tidy(cls, value: str) -> str:\n        return value.strip().title()\n\n@app.post("/users", status_code=201)\nasync def create_user(user: UserIn):\n    return user.model_dump()` },
        { label: 'Headers, cookies, forms and files', language: 'python', code: `from typing import Annotated\nfrom fastapi import Cookie, File, Form, Header, UploadFile\n\n@app.post("/upload")\nasync def upload(\n    file: Annotated[UploadFile, File()],\n    title: Annotated[str, Form()],\n    user_agent: Annotated[str | None, Header()] = None,\n    session: Annotated[str | None, Cookie()] = None,\n):\n    data = await file.read()\n    return {"name": file.filename, "bytes": len(data), "title": title}` },
      ]
    },
    {
      title: 'Output & Errors',
      items: [
        { label: 'Choose what goes out', language: 'python', code: `class UserOut(BaseModel):\n    id: int\n    email: str                    # no password field, so it can never leak\n\n@app.get("/users/{user_id}", response_model=UserOut)\nasync def get_user(user_id: int):\n    return await find_user(user_id)` },
        { label: 'Errors', language: 'python', code: `from fastapi import HTTPException, Request\nfrom fastapi.responses import JSONResponse\n\n@app.get("/orders/{order_id}")\nasync def get_order(order_id: int):\n    order = await find_order(order_id)\n    if order is None:\n        raise HTTPException(status_code=404, detail="Order not found")\n    return order\n\nclass OutOfStock(Exception): ...\n\n@app.exception_handler(OutOfStock)\nasync def out_of_stock(request: Request, exc: OutOfStock):\n    return JSONResponse(status_code=409, content={"detail": "Out of stock"})` },
        { label: 'Streaming and redirects', language: 'python', code: `from fastapi.responses import FileResponse, RedirectResponse, StreamingResponse\n\n@app.get("/stream")\nasync def stream():\n    async def chunks():\n        for i in range(3):\n            yield f"data: {i}\\n\\n"\n    return StreamingResponse(chunks(), media_type="text/event-stream")\n\n@app.get("/old")\nasync def old():\n    return RedirectResponse("/new", status_code=301)` },
      ]
    },
    {
      title: 'Dependencies & Auth',
      items: [
        { label: 'Depends', language: 'python', code: `from typing import Annotated\nfrom fastapi import Depends\n\nasync def get_db():\n    async with SessionLocal() as session:\n        yield session                  # code after yield runs when the request ends\n\nDb = Annotated[AsyncSession, Depends(get_db)]\n\n@app.get("/products")\nasync def products(db: Db):\n    return (await db.scalars(select(Product).limit(20))).all()` },
        { label: 'Bearer token login', language: 'python', code: `import jwt                              # pip install pyjwt\nfrom fastapi import Depends, HTTPException\nfrom fastapi.security import OAuth2PasswordBearer\n\noauth2 = OAuth2PasswordBearer(tokenUrl="token")\n\nasync def current_user(token: Annotated[str, Depends(oauth2)]):\n    try:\n        claims = jwt.decode(token, settings.secret, algorithms=["HS256"])\n    except jwt.InvalidTokenError:\n        raise HTTPException(401, "Invalid token", {"WWW-Authenticate": "Bearer"})\n    return await find_user(int(claims["sub"]))\n\n@app.get("/me")\nasync def me(user: Annotated[User, Depends(current_user)]):\n    return user` },
        { label: 'Protect a whole router', language: 'python', code: `from fastapi import APIRouter, Depends\n\nrouter = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])\n\n@router.get("/stats")\nasync def stats():\n    return {"users": 10}\n\napp.include_router(router)` },
      ]
    },
    {
      title: 'App Structure',
      items: [
        { label: 'Folders', language: 'text', code: `app/\n  main.py          creates the app, includes routers\n  settings.py      environment variables\n  db.py            engine and get_db\n  models.py        database tables\n  schemas.py       Pydantic input and output\n  routers/users.py\ntests/` },
        { label: 'Settings', language: 'python', code: `from pydantic_settings import BaseSettings, SettingsConfigDict\n\nclass Settings(BaseSettings):\n    model_config = SettingsConfigDict(env_file=".env")\n    database_url: str               # missing? the app refuses to start\n    secret: str\n    debug: bool = False\n\nsettings = Settings()` },
        { label: 'Startup, shutdown and middleware', language: 'python', code: `import time\nfrom contextlib import asynccontextmanager\nfrom fastapi import FastAPI, Request\nfrom fastapi.middleware.cors import CORSMiddleware\n\n@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    app.state.pool = await open_pool()\n    yield\n    await app.state.pool.close()\n\napp = FastAPI(lifespan=lifespan)\napp.add_middleware(\n    CORSMiddleware,\n    allow_origins=["https://example.com"],\n    allow_methods=["*"], allow_headers=["*"], allow_credentials=True,\n)\n\n@app.middleware("http")\nasync def timing(request: Request, call_next):\n    start = time.perf_counter()\n    response = await call_next(request)\n    response.headers["X-Time"] = f"{time.perf_counter() - start:.3f}"\n    return response` },
        { label: 'Background tasks and WebSockets', language: 'python', code: `from fastapi import BackgroundTasks, WebSocket, WebSocketDisconnect\n\n@app.post("/signup")\nasync def signup(email: str, tasks: BackgroundTasks):\n    tasks.add_task(send_welcome, email)    # runs after the response is sent\n    return {"ok": True}\n\n@app.websocket("/ws")\nasync def chat(ws: WebSocket):\n    await ws.accept()\n    try:\n        while True:\n            await ws.send_text("You said " + await ws.receive_text())\n    except WebSocketDisconnect:\n        pass`, note: 'Background tasks are lost if the server restarts. Use a queue such as Celery for work that must happen.' },
      ]
    },
    {
      title: 'Test & Ship',
      items: [
        { label: 'Tests', language: 'python', code: `from fastapi.testclient import TestClient\nfrom app.main import app, get_db\n\napp.dependency_overrides[get_db] = fake_db    # swap the real database\nclient = TestClient(app)\n\ndef test_create_user():\n    res = client.post("/users", json={"email": "a@b.co", "age": 30, "name": "ada"})\n    assert res.status_code == 201\n    assert res.json()["name"] == "Ada"\n\ndef test_rejects_children():\n    assert client.post("/users", json={"email": "a@b.co", "age": 5, "name": "x"}).status_code == 422` },
        { label: 'Docker', language: 'dockerfile', code: `FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY ./app ./app\nUSER nobody\nCMD ["fastapi", "run", "app/main.py", "--port", "8000", "--workers", "4", "--proxy-headers"]` },
      ]
    },
  ]
}

export default fastapi
