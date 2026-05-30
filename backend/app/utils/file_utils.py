import os
import uuid
from typing import Optional
import aiofiles
from fastapi import UploadFile
from app.config import get_settings

settings = get_settings()


async def save_upload_file(file: UploadFile, directory: Optional[str] = None) -> str:
    upload_dir = directory or settings.UPLOAD_DIR
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[1] if file.filename else ".bin"
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(upload_dir, filename)

    async with aiofiles.open(file_path, "wb") as out_file:
        content = await file.read()
        await out_file.write(content)

    return file_path


def generate_pdf_from_content(content: dict) -> bytes:
    try:
        import fitz

        doc = fitz.open()
        page = doc.new_page()

        y_position = 72
        line_height = 14
        margin = 72
        page_width = page.rect.width

        def add_text(text: str, fontsize: float = 11, bold: bool = False) -> None:
            nonlocal y_position, page
            if y_position > page.rect.height - margin:
                page = doc.new_page()
                y_position = margin

            fontname = "helv"
            page.insert_text(
                fitz.Point(margin, y_position),
                text,
                fontsize=fontsize,
                fontname=fontname,
            )
            y_position += fontsize + 4

        name = content.get("name", "")
        email = content.get("email", "")
        phone = content.get("phone", "")

        if name:
            add_text(name, fontsize=18, bold=True)
            y_position += 4
        if email or phone:
            contact_line = " | ".join(filter(None, [email, phone]))
            add_text(contact_line, fontsize=10)
            y_position += 8

        summary = content.get("summary", "")
        if summary:
            add_text("PROFESSIONAL SUMMARY", fontsize=13, bold=True)
            y_position += 2
            for line in _wrap_text(summary, 80):
                add_text(line, fontsize=10)
            y_position += 8

        skills = content.get("skills", [])
        if skills:
            add_text("SKILLS", fontsize=13, bold=True)
            y_position += 2
            skills_text = ", ".join(skills) if isinstance(skills, list) else str(skills)
            for line in _wrap_text(skills_text, 80):
                add_text(line, fontsize=10)
            y_position += 8

        experience = content.get("experience", [])
        if experience:
            add_text("EXPERIENCE", fontsize=13, bold=True)
            y_position += 2
            for exp in experience:
                title = exp.get("title", "")
                company = exp.get("company", "")
                dates = exp.get("dates", "")
                add_text(f"{title} - {company}", fontsize=11, bold=True)
                if dates:
                    add_text(dates, fontsize=9)
                description = exp.get("description", "")
                if description:
                    for line in _wrap_text(description, 80):
                        add_text(f"  {line}", fontsize=10)
                bullets = exp.get("bullets", [])
                for bullet in bullets:
                    for line in _wrap_text(f"- {bullet}", 78):
                        add_text(f"  {line}", fontsize=10)
                y_position += 4

        education = content.get("education", [])
        if education:
            add_text("EDUCATION", fontsize=13, bold=True)
            y_position += 2
            for edu in education:
                degree = edu.get("degree", "")
                school = edu.get("school", "")
                dates = edu.get("dates", "")
                add_text(f"{degree} - {school}", fontsize=11, bold=True)
                if dates:
                    add_text(dates, fontsize=9)
                y_position += 4

        projects = content.get("projects", [])
        if projects:
            add_text("PROJECTS", fontsize=13, bold=True)
            y_position += 2
            for proj in projects:
                proj_name = proj.get("name", "")
                add_text(proj_name, fontsize=11, bold=True)
                desc = proj.get("description", "")
                if desc:
                    for line in _wrap_text(desc, 80):
                        add_text(f"  {line}", fontsize=10)
                y_position += 4

        pdf_bytes = doc.tobytes()
        doc.close()
        return pdf_bytes

    except Exception as e:
        raise RuntimeError(f"Failed to generate PDF: {e}")


def _wrap_text(text: str, max_chars: int) -> list:
    words = text.split()
    lines = []
    current_line = ""
    for word in words:
        if len(current_line) + len(word) + 1 <= max_chars:
            current_line = f"{current_line} {word}".strip()
        else:
            if current_line:
                lines.append(current_line)
            current_line = word
    if current_line:
        lines.append(current_line)
    return lines or [""]
