from flask import Blueprint, render_template, redirect, url_for, flash, request, current_app
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename
from datetime import datetime, date
import os
from app import db
from app.models import DailyRecord, Portfolio, ClassChannel, ChannelPost, Project, ProjectAssignment, Message, User
from app.forms import (DailyRecordForm, PortfolioTextForm, PortfolioLinkForm, PortfolioFileForm,
                       ChannelPostForm, MessageForm)

bp = Blueprint('student', __name__, url_prefix='/student')

def student_required(f):
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or current_user.role != 'student':
            flash('学生としてログインする必要があります。', 'warning')
            return redirect(url_for('auth.login'))
        return f(*args, **kwargs)
    return decorated_function


@bp.route('/dashboard')
@login_required
@student_required
def dashboard():
    # 最近の記録
    recent_records = DailyRecord.query.filter_by(student_id=current_user.id)\
        .order_by(DailyRecord.date.desc()).limit(5).all()

    # ポートフォリオ数
    portfolio_count = Portfolio.query.filter_by(student_id=current_user.id).count()

    # 未読メッセージ数
    unread_count = Message.query.filter_by(recipient_id=current_user.id, is_read=False).count()

    # 配属プロジェクト
    assignments = ProjectAssignment.query.filter_by(student_id=current_user.id)\
        .join(Project).add_columns(Project.name, Project.description).all()

    return render_template('student/dashboard.html',
                         recent_records=recent_records,
                         portfolio_count=portfolio_count,
                         unread_count=unread_count,
                         assignments=assignments)


# 日々の記録
@bp.route('/records', methods=['GET', 'POST'])
@login_required
@student_required
def records():
    form = DailyRecordForm()
    if form.validate_on_submit():
        # 既存の記録があるかチェック
        record = DailyRecord.query.filter_by(
            student_id=current_user.id,
            date=form.date.data
        ).first()

        if record:
            # 更新
            record.attendance_status = form.attendance_status.data
            record.activity_note = form.activity_note.data
            record.mood = form.mood.data
            record.reflection = form.reflection.data
            flash('記録を更新しました。', 'success')
        else:
            # 新規作成
            record = DailyRecord(
                student_id=current_user.id,
                date=form.date.data,
                attendance_status=form.attendance_status.data,
                activity_note=form.activity_note.data,
                mood=form.mood.data,
                reflection=form.reflection.data
            )
            db.session.add(record)
            flash('記録を作成しました。', 'success')

        db.session.commit()
        return redirect(url_for('student.records'))

    # 記録一覧
    page = request.args.get('page', 1, type=int)
    records = DailyRecord.query.filter_by(student_id=current_user.id)\
        .order_by(DailyRecord.date.desc())\
        .paginate(page=page, per_page=10, error_out=False)

    # デフォルトで今日の日付をセット
    form.date.data = date.today()

    return render_template('student/records.html', form=form, records=records)


# ポートフォリオ
@bp.route('/portfolio')
@login_required
@student_required
def portfolio():
    page = request.args.get('page', 1, type=int)
    portfolios = Portfolio.query.filter_by(student_id=current_user.id)\
        .order_by(Portfolio.created_at.desc())\
        .paginate(page=page, per_page=10, error_out=False)

    return render_template('student/portfolio.html', portfolios=portfolios)


@bp.route('/portfolio/create/text', methods=['GET', 'POST'])
@login_required
@student_required
def portfolio_create_text():
    form = PortfolioTextForm()
    if form.validate_on_submit():
        portfolio = Portfolio(
            student_id=current_user.id,
            title=form.title.data,
            description=form.description.data,
            portfolio_type='text',
            content=form.content.data,
            tags=form.tags.data
        )
        db.session.add(portfolio)
        db.session.commit()
        flash('ポートフォリオを作成しました。', 'success')
        return redirect(url_for('student.portfolio'))

    return render_template('student/portfolio_create.html', form=form, type='text')


@bp.route('/portfolio/create/link', methods=['GET', 'POST'])
@login_required
@student_required
def portfolio_create_link():
    form = PortfolioLinkForm()
    if form.validate_on_submit():
        portfolio = Portfolio(
            student_id=current_user.id,
            title=form.title.data,
            description=form.description.data,
            portfolio_type='link',
            external_url=form.external_url.data,
            tags=form.tags.data
        )
        db.session.add(portfolio)
        db.session.commit()
        flash('ポートフォリオを作成しました。', 'success')
        return redirect(url_for('student.portfolio'))

    return render_template('student/portfolio_create.html', form=form, type='link')


@bp.route('/portfolio/create/file', methods=['GET', 'POST'])
@login_required
@student_required
def portfolio_create_file():
    form = PortfolioFileForm()
    if form.validate_on_submit():
        file = form.file.data
        if file:
            filename = secure_filename(file.filename)
            # ユニークなファイル名を生成
            filename = f"{current_user.id}_{datetime.now().strftime('%Y%m%d%H%M%S')}_{filename}"
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)

            portfolio = Portfolio(
                student_id=current_user.id,
                title=form.title.data,
                description=form.description.data,
                portfolio_type='file',
                file_path=filename,
                tags=form.tags.data
            )
            db.session.add(portfolio)
            db.session.commit()
            flash('ファイルをアップロードしました。', 'success')
            return redirect(url_for('student.portfolio'))

    return render_template('student/portfolio_create.html', form=form, type='file')


@bp.route('/portfolio/<int:id>/delete', methods=['POST'])
@login_required
@student_required
def portfolio_delete(id):
    portfolio = Portfolio.query.get_or_404(id)
    if portfolio.student_id != current_user.id:
        flash('アクセス権限がありません。', 'danger')
        return redirect(url_for('student.portfolio'))

    # ファイルを削除
    if portfolio.portfolio_type == 'file' and portfolio.file_path:
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], portfolio.file_path)
        if os.path.exists(file_path):
            os.remove(file_path)

    db.session.delete(portfolio)
    db.session.commit()
    flash('ポートフォリオを削除しました。', 'success')
    return redirect(url_for('student.portfolio'))


# チャンネル
@bp.route('/channels')
@login_required
@student_required
def channels():
    channels = ClassChannel.query.order_by(ClassChannel.created_at.desc()).all()
    return render_template('student/channels.html', channels=channels)


@bp.route('/channels/<int:channel_id>')
@login_required
@student_required
def channel_view(channel_id):
    channel = ClassChannel.query.get_or_404(channel_id)
    form = ChannelPostForm()

    page = request.args.get('page', 1, type=int)
    posts = ChannelPost.query.filter_by(channel_id=channel_id)\
        .order_by(ChannelPost.created_at.desc())\
        .paginate(page=page, per_page=20, error_out=False)

    return render_template('student/channel_view.html', channel=channel, posts=posts, form=form)


@bp.route('/channels/<int:channel_id>/post', methods=['POST'])
@login_required
@student_required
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

    return redirect(url_for('student.channel_view', channel_id=channel_id))


# プロジェクト
@bp.route('/projects')
@login_required
@student_required
def projects():
    assignments = ProjectAssignment.query.filter_by(student_id=current_user.id)\
        .join(Project)\
        .add_columns(Project.id, Project.name, Project.description,
                    Project.start_date, Project.end_date,
                    ProjectAssignment.role, ProjectAssignment.notes,
                    ProjectAssignment.assigned_at)\
        .all()

    return render_template('student/projects.html', assignments=assignments)


# メッセージ
@bp.route('/messages')
@login_required
@student_required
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

    return render_template('student/messages.html', messages=messages, view=view)


@bp.route('/messages/send', methods=['GET', 'POST'])
@login_required
@student_required
def messages_send():
    form = MessageForm()

    # 教員のみを選択肢に
    form.recipient_id.choices = [(t.id, t.full_name) for t in User.query.filter_by(role='teacher').all()]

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
        return redirect(url_for('student.messages', view='sent'))

    return render_template('student/messages_send.html', form=form)


@bp.route('/messages/<int:id>/read', methods=['POST'])
@login_required
@student_required
def messages_read(id):
    message = Message.query.get_or_404(id)
    if message.recipient_id != current_user.id:
        flash('アクセス権限がありません。', 'danger')
        return redirect(url_for('student.messages'))

    message.is_read = True
    db.session.commit()
    return redirect(url_for('student.messages'))
