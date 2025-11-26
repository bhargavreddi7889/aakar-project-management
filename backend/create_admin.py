"""
Quick script to create an admin user
Run this once to create your first user
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

# First, set up database
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.core.security import get_password_hash

# Create tables first
Base.metadata.create_all(bind=engine)

# Now import models (after base is initialized)
from app.models.user import User

def create_admin():
    db = SessionLocal()
    try:
        # Check if admin already exists
        admin = db.query(User).filter(User.username == "admin").first()
        if admin:
            print("[OK] Admin user already exists!")
            print(f"   Username: {admin.username}")
            print(f"   Email: {admin.email}")
            return
        
        # Create admin user
        admin = User(
            email="admin@example.com",
            username="admin",
            full_name="Admin User",
            hashed_password=get_password_hash("admin123"),
            is_active=True,
            is_superuser=True,
            role="admin"
        )
        
        db.add(admin)
        db.commit()
        print("[OK] Admin user created successfully!")
        print("   Username: admin")
        print("   Password: admin123")
        print("   Email: admin@example.com")
        
    except Exception as e:
        print(f"[ERROR] Error creating admin: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Creating admin user...")
    create_admin()
    print("Done!")
