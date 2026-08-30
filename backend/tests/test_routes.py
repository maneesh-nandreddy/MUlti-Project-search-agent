def test_stats_empty_database(client):
    response = client.get("/api/stats")
    assert response.status_code == 200

    body = response.json()
    assert body["high_alignment"] == 0
    assert body["applications_sent"] == 0


def test_list_jobs_empty(client):
    response = client.get("/api/jobs")
    assert response.status_code == 200
    assert response.json() == []


def test_list_resumes_empty(client):
    response = client.get("/api/resumes")
    assert response.status_code == 200
    assert response.json() == []


def test_get_missing_resume_returns_404(client):
    response = client.get("/api/resumes/999")
    assert response.status_code == 404


def test_update_missing_resume_returns_404(client):
    response = client.put(
        "/api/resumes/999",
        json={"resume_content": "# Updated", "resume_format": "markdown"},
    )
    assert response.status_code == 404


def test_upload_rejects_non_pdf(client):
    response = client.post(
        "/api/profile/upload",
        files={"file": ("resume.txt", b"plain text resume", "text/plain")},
    )
    assert response.status_code == 400
