from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.food import router as food_router

app=FastAPI(title="EcoLife API")

app.add_middleware(
     CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    )

app.include_router(food_router)

@app.get("/")
def home():
    return {
        "message":"EcoLife Backend Running"
    }