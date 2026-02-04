
@app.post("/tasks/{taskId}/resources", response_model=ResourceResponse)
async def upload_resource(
    taskId: str,
    file: UploadFile = File(...),
    description: str = Form(None),
