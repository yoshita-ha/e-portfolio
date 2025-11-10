from flask_wtf import FlaskForm
from flask_wtf.file import FileField, FileAllowed
from wtforms import StringField, PasswordField, TextAreaField, SelectField, DateField, SubmitField, HiddenField
from wtforms.validators import DataRequired, Email, EqualTo, ValidationError, Length, URL, Optional
from app.models import User

class LoginForm(FlaskForm):
    username = StringField('ユーザー名', validators=[DataRequired()])
    password = PasswordField('パスワード', validators=[DataRequired()])
    submit = SubmitField('ログイン')


class RegistrationForm(FlaskForm):
    username = StringField('ユーザー名', validators=[DataRequired(), Length(min=3, max=64)])
    email = StringField('メールアドレス', validators=[DataRequired(), Email()])
    full_name = StringField('氏名', validators=[DataRequired(), Length(max=100)])
    password = PasswordField('パスワード', validators=[DataRequired(), Length(min=6)])
    password2 = PasswordField('パスワード（確認）', validators=[DataRequired(), EqualTo('password')])
    role = SelectField('役割', choices=[('student', '学生'), ('teacher', '教員')], validators=[DataRequired()])
    student_id = StringField('学生ID', validators=[Optional(), Length(max=20)])
    submit = SubmitField('登録')

    def validate_username(self, username):
        user = User.query.filter_by(username=username.data).first()
        if user:
            raise ValidationError('このユーザー名は既に使用されています。')

    def validate_email(self, email):
        user = User.query.filter_by(email=email.data).first()
        if user:
            raise ValidationError('このメールアドレスは既に登録されています。')


class DailyRecordForm(FlaskForm):
    date = DateField('日付', validators=[DataRequired()])
    attendance_status = SelectField('出席状況',
        choices=[('present', '出席'), ('late', '遅刻'), ('absent', '欠席'), ('excused', '公欠')],
        validators=[Optional()])
    activity_note = TextAreaField('活動内容', validators=[Optional()])
    mood = StringField('気分・体調', validators=[Optional(), Length(max=100)])
    reflection = TextAreaField('振り返り', validators=[Optional()])
    submit = SubmitField('保存')


class PortfolioTextForm(FlaskForm):
    title = StringField('タイトル', validators=[DataRequired(), Length(max=200)])
    description = TextAreaField('説明', validators=[Optional()])
    portfolio_type = HiddenField(default='text')
    content = TextAreaField('内容', validators=[DataRequired()])
    tags = StringField('タグ（カンマ区切り）', validators=[Optional(), Length(max=200)])
    submit = SubmitField('作成')


class PortfolioLinkForm(FlaskForm):
    title = StringField('タイトル', validators=[DataRequired(), Length(max=200)])
    description = TextAreaField('説明', validators=[Optional()])
    portfolio_type = HiddenField(default='link')
    external_url = StringField('URL', validators=[DataRequired(), URL(), Length(max=500)])
    tags = StringField('タグ（カンマ区切り）', validators=[Optional(), Length(max=200)])
    submit = SubmitField('作成')


class PortfolioFileForm(FlaskForm):
    title = StringField('タイトル', validators=[DataRequired(), Length(max=200)])
    description = TextAreaField('説明', validators=[Optional()])
    portfolio_type = HiddenField(default='file')
    file = FileField('ファイル', validators=[
        DataRequired(),
        FileAllowed(['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'zip'], 'このファイル形式は許可されていません。')
    ])
    tags = StringField('タグ（カンマ区切り）', validators=[Optional(), Length(max=200)])
    submit = SubmitField('アップロード')


class ChannelPostForm(FlaskForm):
    content = TextAreaField('投稿内容', validators=[DataRequired()])
    submit = SubmitField('投稿')


class ChannelForm(FlaskForm):
    name = StringField('チャンネル名', validators=[DataRequired(), Length(max=100)])
    description = TextAreaField('説明', validators=[Optional()])
    submit = SubmitField('作成')


class ProjectForm(FlaskForm):
    name = StringField('プロジェクト名', validators=[DataRequired(), Length(max=100)])
    description = TextAreaField('説明', validators=[Optional()])
    start_date = DateField('開始日', validators=[Optional()])
    end_date = DateField('終了日', validators=[Optional()])
    submit = SubmitField('作成')


class ProjectAssignmentForm(FlaskForm):
    student_id = SelectField('学生', coerce=int, validators=[DataRequired()])
    role = StringField('役割', validators=[Optional(), Length(max=100)])
    notes = TextAreaField('メモ', validators=[Optional()])
    submit = SubmitField('配属')


class MessageForm(FlaskForm):
    recipient_id = SelectField('宛先', coerce=int, validators=[DataRequired()])
    subject = StringField('件名', validators=[Optional(), Length(max=200)])
    content = TextAreaField('内容', validators=[DataRequired()])
    submit = SubmitField('送信')
