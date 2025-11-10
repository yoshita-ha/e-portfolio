from flask import Blueprint, redirect, url_for
from flask_login import current_user

bp = Blueprint('common', __name__)

@bp.route('/')
def index():
    if current_user.is_authenticated:
        if current_user.role == 'student':
            return redirect(url_for('student.dashboard'))
        else:
            return redirect(url_for('teacher.dashboard'))
    return redirect(url_for('auth.login'))
