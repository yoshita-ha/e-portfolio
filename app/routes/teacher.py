from flask import Blueprint, render_template, redirect, url_for, flash, request
from flask_login import login_required, current_user
from app import db
from app.models import User, DailyRecord, Portfolio, ClassChannel, ChannelPost, Project, ProjectAssignment, Message
from app.forms import ChannelForm, ChannelPostForm, ProjectForm, ProjectAssignmentForm, MessageForm

bp = Blueprint('teacher', __name__, url_prefix='/teacher')

def teacher_required(f):
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or current_user.role != 'teacher':
            flash('教員としてログインする必要があります。', 'warning')
            return redirect(url_for('auth.login'))
        return f(*args, **kwargs)
    return decorated_function


@bp.route('/dashboard')
@login_required
@teacher_required
def dashboard():
    # 統計情報
    student_count = User.query.filter_by(role='student').count()
    channel_count = ClassChannel.query.count()
    project_count = Project.query.count()
    unread_count = Message.query.filter_by(recipient_id=current_user.id, is_read=False).count()

    # 最近の投稿
    recent_posts = ChannelPost.query.order_by(ChannelPost.created_at.desc()).limit(10).all()

    return render_template('teacher/dashboard.html',
                         student_count=student_count,
                         channel_count=channel_count,
                         project_count=project_count,
                         unread_count=unread_count,
                         recent_posts=recent_posts)


# 学生一覧と詳細
@bp.route('/students')
@login_required
@teacher_required
def students():
    page = request.args.get('page', 1, type=int)
    students = User.query.filter_by(role='student')\
        .order_by(User.full_name)\
        .paginate(page=page, per_page=20, error_out=False)

    return render_template('teacher/students.html', students=students)


@bp.route('/students/<int:student_id>')
@login_required
@teacher_required
def student_detail(student_id):
    student = User.query.get_or_404(student_id)
    if student.role != 'student':
        flash('学生ではありません。', 'danger')
        return redirect(url_for('teacher.students'))

    # 日々の記録
    records = DailyRecord.query.filter_by(student_id=student_id)\
        .order_by(DailyRecord.date.desc()).limit(20).all()

    # ポートフォリオ
    portfolios = Portfolio.query.filter_by(student_id=student_id)\
        .order_by(Portfolio.created_at.desc()).limit(20).all()

    # プロジェクト配属
    assignments = ProjectAssignment.query.filter_by(student_id=student_id)\
        .join(Project)\
        .add_columns(Project.name, Project.description,
                    ProjectAssignment.role, ProjectAssignment.notes)\
        .all()

    return render_template('teacher/student_detail.html',
                         student=student,
                         records=records,
                         portfolios=portfolios,
                         assignments=assignments)


# チャンネル管理
@bp.route('/channels')
@login_required
@teacher_required
def channels():
    channels = ClassChannel.query.order_by(ClassChannel.created_at.desc()).all()
    return render_template('teacher/channels.html', channels=channels)


@bp.route('/channels/create', methods=['GET', 'POST'])
@login_required
@teacher_required
def channel_create():
    form = ChannelForm()
    if form.validate_on_submit():
        channel = ClassChannel(
            name=form.name.data,
            description=form.description.data,
            created_by=current_user.id
        )
        db.session.add(channel)
        db.session.commit()
        flash('チャンネルを作成しました。', 'success')
        return redirect(url_for('teacher.channels'))

    return render_template('teacher/channel_create.html', form=form)


@bp.route('/channels/<int:channel_id>')
@login_required
@teacher_required
def channel_view(channel_id):
    channel = ClassChannel.query.get_or_404(channel_id)
    form = ChannelPostForm()

    page = request.args.get('page', 1, type=int)
    posts = ChannelPost.query.filter_by(channel_id=channel_id)\
        .order_by(ChannelPost.created_at.desc())\
        .paginate(page=page, per_page=20, error_out=False)

    return render_template('teacher/channel_view.html', channel=channel, posts=posts, form=form)


@bp.route('/channels/<int:channel_id>/post', methods=['POST'])
@login_required
@teacher_required
def channel_post(channel_id):
    channel = ClassChannel.query.get_or_404(channel_id)
    form = ChannelPostForm()

    if form.validate_on_submit():
        post = ChannelPost(
            channel_id=channel_id,
            user_id=current_user.id,
            content=form.content.data
        )
        db.session.add(post)
        db.session.commit()
        flash('投稿しました。', 'success')

    return redirect(url_for('teacher.channel_view', channel_id=channel_id))


# プロジェクト管理
@bp.route('/projects')
@login_required
@teacher_required
def projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()
    return render_template('teacher/projects.html', projects=projects)


@bp.route('/projects/create', methods=['GET', 'POST'])
@login_required
@teacher_required
def project_create():
    form = ProjectForm()
    if form.validate_on_submit():
        project = Project(
            name=form.name.data,
            description=form.description.data,
            start_date=form.start_date.data,
            end_date=form.end_date.data
        )
        db.session.add(project)
        db.session.commit()
        flash('プロジェクトを作成しました。', 'success')
        return redirect(url_for('teacher.projects'))

    return render_template('teacher/project_create.html', form=form)


@bp.route('/projects/<int:project_id>')
@login_required
@teacher_required
def project_detail(project_id):
    project = Project.query.get_or_404(project_id)

    # 配属学生
    assignments = ProjectAssignment.query.filter_by(project_id=project_id)\
        .join(User)\
        .add_columns(User.id, User.full_name, User.student_id,
                    ProjectAssignment.role, ProjectAssignment.notes,
                    ProjectAssignment.assigned_at)\
        .all()

    return render_template('teacher/project_detail.html', project=project, assignments=assignments)


@bp.route('/projects/<int:project_id>/assign', methods=['GET', 'POST'])
@login_required
@teacher_required
def project_assign(project_id):
    project = Project.query.get_or_404(project_id)
    form = ProjectAssignmentForm()

    # 学生を選択肢に
    form.student_id.choices = [(s.id, f"{s.full_name} ({s.student_id or s.username})")
                                for s in User.query.filter_by(role='student').order_by(User.full_name).all()]

    if form.validate_on_submit():
        # 既に配属されているかチェック
        existing = ProjectAssignment.query.filter_by(
            project_id=project_id,
            student_id=form.student_id.data
        ).first()

        if existing:
            flash('この学生は既に配属されています。', 'warning')
        else:
            assignment = ProjectAssignment(
                project_id=project_id,
                student_id=form.student_id.data,
                role=form.role.data,
                notes=form.notes.data
            )
            db.session.add(assignment)
            db.session.commit()
            flash('学生を配属しました。', 'success')

        return redirect(url_for('teacher.project_detail', project_id=project_id))

    return render_template('teacher/project_assign.html', project=project, form=form)


# メッセージ
@bp.route('/messages')
@login_required
@teacher_required
def messages():
    page = request.args.get('page', 1, type=int)
    view = request.args.get('view', 'inbox')

    if view == 'sent':
        messages = Message.query.filter_by(sender_id=current_user.id)\
            .order_by(Message.created_at.desc())\
            .paginate(page=page, per_page=20, error_out=False)
    else:
        messages = Message.query.filter_by(recipient_id=current_user.id)\
            .order_by(Message.created_at.desc())\
            .paginate(page=page, per_page=20, error_out=False)

    return render_template('teacher/messages.html', messages=messages, view=view)


@bp.route('/messages/send', methods=['GET', 'POST'])
@login_required
@teacher_required
def messages_send():
    form = MessageForm()

    # 学生のみを選択肢に
    form.recipient_id.choices = [(s.id, s.full_name) for s in User.query.filter_by(role='student').order_by(User.full_name).all()]

    if form.validate_on_submit():
        message = Message(
            sender_id=current_user.id,
            recipient_id=form.recipient_id.data,
            subject=form.subject.data,
            content=form.content.data
        )
        db.session.add(message)
        db.session.commit()
        flash('メッセージを送信しました。', 'success')
        return redirect(url_for('teacher.messages', view='sent'))

    return render_template('teacher/messages_send.html', form=form)


@bp.route('/messages/<int:id>/read', methods=['POST'])
@login_required
@teacher_required
def messages_read(id):
    message = Message.query.get_or_404(id)
    if message.recipient_id != current_user.id:
        flash('アクセス権限がありません。', 'danger')
        return redirect(url_for('teacher.messages'))

    message.is_read = True
    db.session.commit()
    return redirect(url_for('teacher.messages'))
