from fastapi import FastAPI, HTTPException
from models import UserCreate, UserUpdate
#from database import db, metadata, engine
from prisma import Prisma

app = FastAPI()
db = Prisma()

# Create tables
#metadata.create_all(engine)

# Events for database connection lifecycle
@app.on_event("startup")
async def startup():
    await db.connect()

@app.on_event("shutdown")
async def shutdown():
    await db.disconnect()

@app.get("/hello")
async def root():
    return {"message": "Hello World!!!!!"}

@app.get("/users")
async def get_users():
    return await db.user.find_many()

@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await db.user.find_first(where={"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.post("/users", status_code=201)
async def create_user(user: UserCreate):
    try:
        user = await db.user.create(data=user.dict())
        return user
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/users/{user_id}")
async def update_user(user_id: int, user: UserUpdate):
    try:
        user = await db.user.update(where={"id": user_id}, data=user.dict())
        return user
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: int):
    try:
        await db.user.delete(where={"id": user_id})
        return None
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))




