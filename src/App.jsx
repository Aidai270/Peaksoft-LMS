import { useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import loginImage from './assets/login_image.png'
import { Button } from './components/ui/Button.jsx'
import { Input } from './components/ui/Input.jsx'

const navigation = [
  { id: 'groups', label: 'Группы', icon: 'groups' },
  { id: 'courses', label: 'Курсы', icon: 'screen' },
  { id: 'teachers', label: 'Учителя', icon: 'teacher' },
  { id: 'students', label: 'Студенты', icon: 'student' },
]

const people = [
  { id: 1, name: 'Студент 1', group: 'JS-15-05', format: 'Онлайн', specialization: 'Frontend', phone: '0000000001', email: 'student1@example.com', password: 'demo-only' },
  { id: 2, name: 'Студент 2', group: 'JS-15-05', format: 'Онлайн', specialization: 'UI/UX Design', phone: '0000000002', email: 'student2@example.com', password: 'demo-only' },
  { id: 3, name: 'Студент 3', group: 'JS-15-05', format: 'Офлайн', specialization: 'Backend', phone: '0000000003', email: 'student3@example.com', password: 'demo-only' },
  { id: 4, name: 'Студент 4', group: 'JS-15-05', format: 'Онлайн', specialization: 'Data Science', phone: '0000000004', email: 'student4@example.com', password: 'demo-only' },
]

const initialGroups = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  title: index % 3 === 0 ? 'JavaScript 15' : index % 3 === 1 ? 'Java 12' : 'Data Engineer',
  date: '2019–2020',
  description: 'Практический курс для освоения современных технологий и командной разработки.',
}))

const initialCourses = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  title: index % 2 ? 'React Developer' : 'Data Engineer',
  date: '2019–2020',
  description: 'Практический курс с лекциями, заданиями и поддержкой преподавателя.',
}))

function App() {
  const location = useLocation()

  if (location.pathname === '/' || location.pathname === '/login') {
    return <LoginPage />
  }

  if (location.pathname.startsWith('/student')) {
    return <StudentApp />
  }

  if (location.pathname.startsWith('/instructor')) {
    return <InstructorApp />
  }

  return <AdminApp />
}

function AdminApp() {
  const location = useLocation()
  const navigate = useNavigate()
  const [modal, setModal] = useState(null)
  const [courseTab, setCourseTab] = useState('students')
  const [openMenu, setOpenMenu] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)
  const [groups, setGroups] = useState(initialGroups)
  const [courses, setCourses] = useState(initialCourses)

  const section = location.pathname.split('/')[1] || 'groups'
  const sectionTitle = navigation.find((item) => item.id === section)?.label

  const addItem = (item) => {
    if (modal === 'groups') {
      setGroups((value) => [{ ...item, id: Date.now() }, ...value])
    } else {
      setCourses((value) => [{ ...item, id: Date.now() }, ...value])
    }
    setModal(null)
    showToast(`${modal === 'groups' ? 'Группа' : 'Курс'} успешно создан`, 'success')
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 3000)
  }

  const deleteItem = () => {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'groups') {
      setGroups((value) => value.filter((item) => item.id !== deleteTarget.item.id))
    } else if (deleteTarget.kind === 'courses') {
      setCourses((value) => value.filter((item) => item.id !== deleteTarget.item.id))
    }
    setDeleteTarget(null)
    setOpenMenu(null)
    showToast('Запись успешно удалена', 'success')
  }

  return (
    <div className="dashboard">
      <Sidebar
        active={section}
        onChange={(nextSection) => {
          navigate(`/${nextSection}`)
          setOpenMenu(null)
        }}
      />
      <div className="dashboard__main">
        <Header onLogout={() => navigate('/login')} />
        <div className="dashboard__body">
          <div className="mobile-title">{sectionTitle}</div>
          <Routes>
            <Route path="/" element={<Navigate to="/groups" replace />} />
            <Route
              path="/groups"
              element={
                <CardsPage
                  items={groups}
                  kind="groups"
                  openMenu={openMenu}
                  onMenuChange={setOpenMenu}
                  onDelete={(item) => setDeleteTarget({ item, kind: 'groups' })}
                  onOpen={(item) => navigate(`/groups/${item.id}`)}
                  onCreate={() => setModal('groups')}
                />
              }
            />
            <Route
              path="/groups/:id"
              element={<DetailRoute items={groups} kind="groups" />}
            />
            <Route
              path="/courses"
              element={
                <CardsPage
                  items={courses}
                  kind="courses"
                  openMenu={openMenu}
                  onMenuChange={setOpenMenu}
                  onDelete={(item) => setDeleteTarget({ item, kind: 'courses' })}
                  onOpen={(item) => navigate(`/courses/${item.id}`)}
                  onCreate={() => setModal('courses')}
                />
              }
            />
            <Route
              path="/courses/:id"
              element={
                <DetailRoute
                  items={courses}
                  kind="courses"
                  courseTab={courseTab}
                  onTabChange={setCourseTab}
                  onAssign={() => setModal('assign')}
                />
              }
            />
            <Route
              path="/teachers"
              element={<PeoplePage kind="teachers" onAdd={() => setModal('teacher')} />}
            />
            <Route
              path="/students"
              element={
                <PeoplePage
                  kind="students"
                  onAdd={() => setModal('student')}
                  onImport={() => setModal('import')}
                />
              }
            />
            <Route path="*" element={<Navigate to="/groups" replace />} />
          </Routes>
        </div>
      </div>

      {modal && (
        modal === 'groups' || modal === 'courses' ? (
          <CreateModal kind={modal} onClose={() => setModal(null)} onSubmit={addItem} />
        ) : (
          <PeopleModal kind={modal} onClose={() => setModal(null)} />
        )
      )}
      {deleteTarget && (
        <ConfirmDialog
          title={`Вы уверены, что хотите удалить ${deleteTarget.kind === 'groups' ? 'группу' : 'курс'}?`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={deleteItem}
        />
      )}
      {toast && <Toast type={toast.type}>{toast.message}</Toast>}
    </div>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-brand">
          <div>PEAKSOFT <i /></div>
          <img src={loginImage} alt="Студент с ноутбуком" />
        </div>
      </section>
      <section className="login-content">
        <form className="login-form" onSubmit={(event) => { event.preventDefault(); navigate('/groups') }}>
          <h1>Добро пожаловать <span>в <b>PEAKSOFT LMS</b> !</span></h1>
          <Input label="Логин:" placeholder="Введите логин" required />
          <Input
            label="Пароль:"
            type={showPassword ? 'text' : 'password'}
            placeholder="Введите пароль"
            required
            trailing={
              <button className="login-password-toggle" type="button" onClick={() => setShowPassword((value) => !value)}>
                <Icon name="eye" />
              </button>
            }
          />
          <a href="#forgot">Забыли пароль?</a>
          <Button type="submit">Войти</Button>
        </form>
      </section>
    </main>
  )
}

const lessons = Array.from({ length: 6 }, (_, index) => ({
  id: index + 1,
  title: `LESSON_${index + 1}`,
}))

function StudentApp() {
  const navigate = useNavigate()

  return (
    <div className="student-dashboard">
      <StudentSidebar onCourses={() => navigate('/student/courses')} />
      <div className="student-dashboard__main">
        <StudentHeader />
        <div className="student-dashboard__body">
          <Routes>
            <Route path="/student" element={<Navigate to="/student/courses" replace />} />
            <Route
              path="/student/courses"
              element={
                <StudentCourses
                  onOpen={(course) => navigate(`/student/courses/${course.id}`)}
                />
              }
            />
            <Route
              path="/student/courses/:id"
              element={<StudentCourse onNavigate={(type) => navigate(type)} />}
            />
            <Route path="/student/courses/:id/test" element={<StudentTest />} />
            <Route path="/student/courses/:id/video" element={<StudentVideo />} />
            <Route path="/student/*" element={<Navigate to="/student/courses" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

function InstructorApp() {
  const navigate = useNavigate()
  const [courseModal, setCourseModal] = useState(false)
  const [groupAdded, setGroupAdded] = useState(false)

  return (
    <div className="student-dashboard instructor-dashboard">
      <StudentSidebar onCourses={() => navigate('/instructor/courses')} />
      <div className="student-dashboard__main">
        <InstructorHeader />
        <div className="student-dashboard__body">
          <Routes>
            <Route path="/instructor" element={<Navigate to="/instructor/courses" replace />} />
            <Route
              path="/instructor/courses"
              element={<StudentCourses onOpen={(course) => navigate(`/instructor/courses/${course.id}`)} />}
            />
            <Route
              path="/instructor/courses/:id"
              element={<InstructorCourse groupAdded={groupAdded} setGroupAdded={setGroupAdded} onAddGroup={() => setCourseModal(true)} />}
            />
            <Route path="/instructor/courses/:id/test/create" element={<TestBuilder />} />
            <Route path="/instructor/courses/:id/test/:testId" element={<InstructorTestResults />} />
            <Route path="/instructor/courses/:id/video/:materialId" element={<InstructorMedia type="video" />} />
            <Route path="/instructor/courses/:id/presentation/:materialId" element={<InstructorMedia type="presentation" />} />
            <Route path="/instructor/courses/:id/assignment/create" element={<AssignmentEditor />} />
            <Route path="/instructor/courses/:id/assignment/:assignmentId" element={<AssignmentView />} />
            <Route path="/instructor/*" element={<Navigate to="/instructor/courses" replace />} />
          </Routes>
        </div>
      </div>
      {courseModal && (
        <AddGroupModal
          onClose={() => setCourseModal(false)}
          onAdd={() => { setGroupAdded(true); setCourseModal(false) }}
        />
      )}
    </div>
  )
}

function InstructorHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="student-header">
      <button className="student-profile" type="button" onClick={() => setMenuOpen((value) => !value)}>
        <span className="avatar"><Icon name="user" /></span>
        <span>Инструктор</span>
        <Icon name="chevron" />
      </button>
      {menuOpen && (
        <div className="profile-menu student-profile-menu">
          <span className="profile-menu__label">Сменить роль</span>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/groups')}>
            <Icon name="groups" />Администратор
          </button>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/student/courses')}>
            <Icon name="student" />Студент
          </button>
          <button className="profile-menu__role profile-menu__role--active" type="button" onClick={() => setMenuOpen(false)}>
            <Icon name="teacher" />Инструктор
          </button>
          <button type="button" onClick={() => navigate('/login')}><Icon name="logout" />Выйти</button>
        </div>
      )}
    </header>
  )
}

function InstructorCourse({ onAddGroup, groupAdded, setGroupAdded }) {
  const [tab, setTab] = useState('materials')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [materialModal, setMaterialModal] = useState(null)
  const [lessonToDelete, setLessonToDelete] = useState(null)
  const [lessonItems, setLessonItems] = useState(
    lessons.slice(0, 4).map((lesson) => ({ ...lesson, title: `LESSON_${lesson.id}` })),
  )
  const [courseStudents, setCourseStudents] = useState(people)
  const navigate = useNavigate()
  const { id } = useParams()

  return (
    <div className="instructor-course">
      <div className="detail-tabs instructor-tabs">
        <button className={tab === 'materials' ? 'active' : ''} type="button" onClick={() => setTab('materials')}>Материалы</button>
        <button className={tab === 'students' ? 'active' : ''} type="button" onClick={() => setTab('students')}>Студенты</button>
      </div>
      {tab === 'materials' ? (
        <>
          <div className="materials-toolbar">
            <div className="breadcrumbs">Курсы <span>›</span> Data Engineer <span>›</span> Материалы</div>
            <Button size="small" onClick={() => setMaterialModal({ type: 'lesson' })}>＋ Добавить урок</Button>
          </div>
          <div className="lesson-grid instructor-lessons">
            {lessonItems.map((lesson) => (
              <InstructorLesson
                lesson={lesson}
                key={lesson.id}
                onAdd={(type) => setMaterialModal({ type, lessonId: lesson.id })}
                onDelete={() => setLessonToDelete(lesson)}
                onTest={() => navigate(`/instructor/courses/${id}/test/1`)}
                onVideo={() => navigate(`/instructor/courses/${id}/video/1`)}
                onPresentation={() => navigate(`/instructor/courses/${id}/presentation/1`)}
                onAssignment={() => navigate(`/instructor/courses/${id}/assignment/create`)}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="instructor-actions">
            <div className="breadcrumbs">Курсы <span>›</span> Data Engineer <span>›</span> Студенты</div>
            {groupAdded ? (
              <Button variant="danger" size="small" onClick={() => setConfirmDelete(true)}>Удалить группу с курса</Button>
            ) : (
              <Button size="small" onClick={onAddGroup}><Icon name="groups" />Добавить группу в курс</Button>
            )}
          </div>
          <PeopleTable
            rows={groupAdded ? courseStudents : []}
            kind="instructorStudents"
            onDelete={(person) => setCourseStudents((value) => value.filter((item) => item.id !== person.id))}
          />
        </>
      )}
      {confirmDelete && (
        <ConfirmDialog
          title="Вы уверены, что хотите удалить группу с курса?"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => { setGroupAdded(false); setConfirmDelete(false) }}
        />
      )}
      {materialModal && (
        <MaterialModal
          type={materialModal.type}
          onClose={() => setMaterialModal(null)}
          onCreateTest={() => navigate(`/instructor/courses/${id}/test/create`)}
          onSubmit={(title) => {
            if (materialModal.type === 'lesson') {
              setLessonItems((value) => [
                ...value,
                { id: Date.now(), title: title || `LESSON_${value.length + 1}` },
              ])
            }
            setMaterialModal(null)
          }}
        />
      )}
      {lessonToDelete && (
        <ConfirmDialog
          title={`Удалить урок «${lessonToDelete.title}»?`}
          onCancel={() => setLessonToDelete(null)}
          onConfirm={() => {
            setLessonItems((value) => value.filter((lesson) => lesson.id !== lessonToDelete.id))
            setLessonToDelete(null)
          }}
        />
      )}
    </div>
  )
}

function InstructorLesson({ lesson, onAdd, onDelete, onTest, onVideo, onPresentation, onAssignment }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <article className="lesson-card instructor-lesson">
      <div className="instructor-lesson__head">
        <button type="button" aria-label="Редактировать"><Icon name="edit" /></button>
        <h2>{lesson.title}</h2>
        <div className="lesson-add">
          <button type="button" onClick={() => setMenuOpen((value) => !value)}>Добавить <Icon name="chevron" /></button>
          {menuOpen && (
            <div className="lesson-add__menu">
              {[
                ['video', 'Видеоурок'],
                ['presentation', 'Презентация'],
                ['document', 'Задание'],
                ['link', 'Ссылка'],
                ['test', 'Тест'],
              ].map(([type, label]) => (
                <button type="button" key={type} onClick={() => { setMenuOpen(false); type === 'test' ? onAdd('test') : onAdd(type) }}>{label}</button>
              ))}
            </div>
          )}
        </div>
        <button className="lesson-delete" type="button" aria-label="Удалить" onClick={onDelete}><Icon name="trash" /></button>
      </div>
      <button type="button" onClick={onVideo}><Icon name="video" />Видеоурок</button>
      <button type="button" onClick={onPresentation}><Icon name="presentation" />Презентация</button>
      <button type="button" onClick={onAssignment}><Icon name="document" />Задание</button>
      <button type="button" onClick={() => onAdd('link')}><Icon name="link" />Ссылка</button>
      <button type="button" onClick={onTest}><Icon name="test" />Тест</button>
    </article>
  )
}

function MaterialModal({ type, onClose, onCreateTest, onSubmit }) {
  const [title, setTitle] = useState('')
  const titles = {
    lesson: 'Добавить урок',
    video: 'Добавить видеоурок',
    presentation: 'Добавить презентацию',
    document: 'Добавить задание',
    link: 'Добавить ссылку',
    test: 'Добавить тест',
  }
  const submit = (event) => {
    event.preventDefault()
    if (type === 'test') onCreateTest()
    else onSubmit(title)
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="create-modal people-modal material-modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <div className="create-modal__header">{titles[type]}</div>
        <div className="create-modal__body">
          <div className="people-modal__fields">
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={type === 'lesson' ? 'Название урока' : `Введите название ${type === 'link' ? 'ссылки' : 'материала'}`}
              required
            />
            {['video', 'presentation', 'document'].includes(type) && <Input placeholder="Введите описание" />}
            {type === 'video' && <Input placeholder="Вставьте ссылку на видеоурок" />}
            {type === 'link' && <Input placeholder="Вставьте ссылку" />}
            {['presentation', 'document'].includes(type) && (
              <label className="file-control"><span>Выберите файл</span><input type="file" /><b>Обзор...</b></label>
            )}
          </div>
          <div className="create-modal__actions">
            <Button variant="outline" size="small" type="button" onClick={onClose}>Отмена</Button>
            <Button size="small" type="submit">{type === 'test' ? 'Создать' : 'Добавить'}</Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function AddGroupModal({ onClose, onAdd }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="create-modal people-modal" onSubmit={(event) => { event.preventDefault(); onAdd() }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="create-modal__header">Добавить студентов группы в курс</div>
        <div className="create-modal__body">
          <select className="modal-control" required defaultValue="">
            <option value="" disabled>Группа</option>
            <option>JS-15-22</option>
            <option>Java-12</option>
          </select>
          <div className="create-modal__actions">
            <Button variant="outline" size="small" type="button" onClick={onClose}>Отмена</Button>
            <Button size="small" type="submit">Добавить</Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function InstructorTestResults() {
  const [accepting, setAccepting] = useState(true)
  const results = [
    ['Anna Karimova', 5, 5, '50 %'],
    ['Elena Petrova', 6, 4, '60 %'],
    ['Maksat Asanov', 2, 8, '20 %'],
    ['Aida Sadykova', 4, 6, '40 %'],
  ]

  return (
    <div className="instructor-test">
      <div className="test-page-heading">
        <h1>Название теста</h1>
        <div className="student-breadcrumbs">Мои курсы <span>›</span> Data Engineer <span>›</span><b>Название теста</b></div>
      </div>
      <div className={`answer-status ${accepting ? 'answer-status--on' : 'answer-status--off'}`}>
        <span>{accepting ? 0 : results.length} ответов</span>
        <label>
          {accepting ? 'Ответы принимаются' : 'Ответы не принимаются'}
          <input type="checkbox" checked={accepting} onChange={(event) => setAccepting(event.target.checked)} />
          <i />
        </label>
      </div>
      {accepting ? (
        <div className="empty-results">Ответы принимаются</div>
      ) : (
        <div className="table-card results-table">
          <table>
            <thead><tr><th>Имя Фамилия</th><th>Правильных ответов</th><th>Неправильных ответов</th><th>Баллы</th></tr></thead>
            <tbody>{results.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function TestBuilder() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [multiple, setMultiple] = useState(false)
  const [questionCount, setQuestionCount] = useState(1)

  return (
    <form className="test-builder" onSubmit={(event) => { event.preventDefault(); navigate(`/instructor/courses/${id}/test/1`) }}>
      <div className="test-builder__title">
        <label>Название теста</label>
        <Input placeholder="Введите название теста" required />
      </div>
      {Array.from({ length: questionCount }, (_, index) => (
        <div className="question-builder" key={index}>
          <b>{index + 1}</b>
          <Input placeholder="Вопрос" required />
          <div className="question-type">
            <label><input type="radio" checked={!multiple} onChange={() => setMultiple(false)} />Один из списка</label>
            <label><input type="radio" checked={multiple} onChange={() => setMultiple(true)} />Несколько из списка</label>
          </div>
          <label className="answer-builder">
            <input type={multiple ? 'checkbox' : 'radio'} name={`answer-${index}`} />
            <span>Вариант 1</span>
          </label>
          <p>Добавить вариант или <button type="button">добавить вариант “Другое”</button></p>
        </div>
      ))}
      <div className="test-builder__actions">
        <Button variant="outline" size="small" type="button" onClick={() => navigate(-1)}>Отмена</Button>
        <Button size="small" type="submit">Сохранить</Button>
      </div>
      <button className="add-question" type="button" onClick={() => setQuestionCount((value) => value + 1)}>＋</button>
    </form>
  )
}

function InstructorMedia({ type }) {
  return (
    <article className="instructor-media">
      <div className={`media-preview media-preview--${type}`}>
        {type === 'video' ? (
          <>
            <span>NINJA</span>
            <button type="button" aria-label="Воспроизвести">▶</button>
          </>
        ) : (
          <div className="presentation-slide">
            <b>DATA ENGINEERING</b>
            <span>Презентация к уроку</span>
          </div>
        )}
      </div>
      <h1>{type === 'video' ? 'Человек-паук: Нет пути домой (2021) смотреть онлайн' : 'Введение в Data Engineering'}</h1>
      <p>
        Добро пожаловать на внутреннюю страницу материала. Здесь размещено описание
        урока, полезные материалы и основная информация для студентов курса.
      </p>
    </article>
  )
}

function AssignmentEditor() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [content, setContent] = useState('Опишите задание для студентов...')
  const tools = [
    ['B', 'Жирный текст'],
    ['I', 'Курсив'],
    ['U', 'Подчеркнутый текст'],
    ['H', 'Заголовок'],
    ['•', 'Маркированный список'],
    ['1.', 'Нумерованный список'],
    ['🔗', 'Вставить ссылку'],
    ['</>', 'Код'],
  ]

  return (
    <form className="assignment-editor" onSubmit={(event) => { event.preventDefault(); navigate(`/instructor/courses/${id}/assignment/1`) }}>
      <div className="student-breadcrumbs">Курсы <span>›</span> Data Engineer <span>›</span><b>Создать задание</b></div>
      <label className="assignment-title">
        Создать задание
        <Input placeholder="Название задания" required />
      </label>
      <div className="rich-editor">
        <div className="rich-editor__toolbar">
          {tools.map(([icon, label]) => <button title={label} type="button" key={label}>{icon}</button>)}
          <label title="Добавить картинку"><input type="file" accept="image/*" />▧</label>
          <label title="Прикрепить файл"><input type="file" />📎</label>
        </div>
        <textarea value={content} onChange={(event) => setContent(event.target.value)} />
        <div className="assignment-attachment">
          <div className="floral-placeholder">Материал к заданию</div>
          <button type="button">Удалить</button>
        </div>
        <div className="assignment-code">
          <span>&lt;/&gt;</span>
          <Input placeholder="Вставьте код" />
        </div>
      </div>
      <div className="test-builder__actions">
        <Button variant="outline" size="small" type="button" onClick={() => navigate(-1)}>Отмена</Button>
        <Button size="small" type="submit">Сохранить</Button>
      </div>
    </form>
  )
}

function AssignmentView() {
  return (
    <article className="assignment-view">
      <h1>Название задания</h1>
      <a href="#document">Название файла формат</a>
      <pre>{`class BankAccount {
  private accountBalance: number = 0;

  get balance(): number {
    return this.accountBalance;
  }

  set balance(value: number) {
    if (value < 0) throw new Error('Cannot set negative balance.');
    this.accountBalance = value;
  }
}`}</pre>
    </article>
  )
}

function StudentSidebar({ onCourses }) {
  return (
    <aside className="student-sidebar">
      <div className="sidebar__logo">PEAKSOFT <i /></div>
      <button className="sidebar__link sidebar__link--active" type="button" onClick={onCourses}>
        <Icon name="screen" />
        <span>Мои курсы</span>
      </button>
    </aside>
  )
}

function StudentHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="student-header">
      <button className="notification-button" type="button" aria-label="Уведомления">
        <Icon name="bell" /><i />
      </button>
      <button className="student-profile" type="button" onClick={() => setMenuOpen((value) => !value)}>
        <span className="avatar"><Icon name="user" /></span>
        <span>Студент</span>
        <Icon name="chevron" />
      </button>
      {menuOpen && (
        <div className="profile-menu student-profile-menu">
          <span className="profile-menu__label">Сменить роль</span>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/groups')}>
            <Icon name="groups" />Администратор
          </button>
          <button className="profile-menu__role profile-menu__role--active" type="button" onClick={() => setMenuOpen(false)}>
            <Icon name="student" />Студент
          </button>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/instructor/courses')}>
            <Icon name="teacher" />Инструктор
          </button>
          <button type="button" onClick={() => navigate('/login')}>
            <Icon name="logout" />Выйти
          </button>
        </div>
      )}
    </header>
  )
}

function StudentCourses({ onOpen }) {
  return (
    <div className="student-cards">
      {initialCourses.map((course, index) => (
        <article className="learning-card" key={course.id}>
          <button className="learning-card__open" type="button" onClick={() => onOpen(course)}>
            <div className={`learning-card__cover cover-${(index % 4) + 1}`}>
              <div className="server-rack"><i /><i /><i /><i /></div>
              <span>COURSE</span>
            </div>
            <div className="learning-card__content">
              <div className="learning-card__heading">
                <h2>{course.title}</h2>
                <time>{course.date}</time>
              </div>
              <p>{course.description}</p>
            </div>
          </button>
        </article>
      ))}
    </div>
  )
}

function StudentCourse({ onNavigate }) {
  const { id } = useParams()

  return (
    <div className="lesson-grid">
      {lessons.map((lesson) => (
        <article className="lesson-card" key={lesson.id}>
          <h2>{lesson.title}</h2>
          <button type="button" onClick={() => onNavigate(`/student/courses/${id}/video`)}>
            <Icon name="video" />Видеоурок
          </button>
          <button type="button"><Icon name="presentation" />Презентация</button>
          <button type="button"><Icon name="document" />Задание</button>
          <button type="button"><Icon name="link" />Ссылка</button>
          <button type="button" onClick={() => onNavigate(`/student/courses/${id}/test`)}>
            <Icon name="test" />Тест
          </button>
        </article>
      ))}
    </div>
  )
}

const questions = [
  { title: 'Какого типа данных нет в Java?', answers: ['int', 'float', 'double', 'bubble'], correct: 'bubble' },
  { title: 'Какого типа данных нет в Java?', answers: ['int', 'float', 'double', 'bubble'], correct: 'bubble' },
]

function StudentTest() {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = questions.reduce(
    (total, question, index) => total + (answers[index] === question.correct ? 1 : 0),
    0,
  )

  return (
    <div className="student-inner">
      <div className="test-page-heading">
        <h1>{submitted ? 'Data Engineer' : 'Название теста'}</h1>
        <div className="student-breadcrumbs">
          Мои курсы <span>›</span> Data Engineer <span>›</span>
          <b>{submitted ? 'lesson 1' : 'Название теста'}</b>
        </div>
      </div>
      <div className="test-summary">
        {submitted ? `Набрано баллов ${score} из ${questions.length}` : 'Название теста'}
      </div>
      <div className={`test-card ${submitted ? 'test-card--result' : ''}`}>
        {questions.map((question, questionIndex) => (
          <fieldset key={question.title + questionIndex}>
            <legend>
              <span>{questionIndex + 1}. {question.title}</span>
              {submitted && <b>{answers[questionIndex] === question.correct ? 1 : 0} баллов из 1</b>}
            </legend>
            {question.answers.map((answer) => (
              <label
                className={[
                  submitted && answer === question.correct ? 'answer--correct' : '',
                  submitted && answers[questionIndex] === answer && answer !== question.correct ? 'answer--wrong' : '',
                ].filter(Boolean).join(' ')}
                key={answer}
              >
                <input
                  type="radio"
                  name={`question-${questionIndex}`}
                  checked={answers[questionIndex] === answer}
                  disabled={submitted}
                  onChange={() => setAnswers((value) => ({ ...value, [questionIndex]: answer }))}
                />
                <i aria-hidden="true">
                  {submitted && answer === question.correct && '✓'}
                  {submitted && answers[questionIndex] === answer && answer !== question.correct && '×'}
                </i>
                <span>{answer}</span>
              </label>
            ))}
          </fieldset>
        ))}
        {!submitted && <Button size="small" type="button" onClick={() => setSubmitted(true)}>Отправить</Button>}
      </div>
    </div>
  )
}

function StudentVideo() {
  return (
    <div className="student-inner">
      <div className="student-breadcrumbs">Data Engineer <span>›</span> LESSON_1 <span>›</span> Видеоурок</div>
      <article className="video-lesson">
        <div className="video-placeholder">
          <button type="button" aria-label="Воспроизвести">▶</button>
        </div>
        <h1>Знакомство с курсом</h1>
        <p>
          В этом уроке вы познакомитесь со структурой курса, основными инструментами
          и узнаете, как выполнять практические задания.
        </p>
      </article>
    </div>
  )
}

function DetailRoute({ items, kind, ...props }) {
  const { id } = useParams()
  const item = items.find((entry) => String(entry.id) === id)

  if (!item) {
    return <Navigate to={`/${kind}`} replace />
  }

  return <DetailPage kind={kind} item={item} {...props} />
}

function Sidebar({ active, onChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        PEAKSOFT <i />
      </div>
      <nav className="sidebar__nav" aria-label="Главная навигация">
        {navigation.map((item) => (
          <button
            className={`sidebar__link ${active === item.id ? 'sidebar__link--active' : ''}`}
            type="button"
            key={item.id}
            onClick={() => onChange(item.id)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

function Header({ onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="dashboard-header">
      <button className="dashboard-header__profile" type="button" onClick={() => setMenuOpen((value) => !value)}>
        <span className="avatar"><Icon name="user" /></span>
        <span>Администратор</span>
        <Icon name="chevron" />
      </button>
      {menuOpen && (
        <div className="profile-menu">
          <span className="profile-menu__label">Сменить роль</span>
          <button className="profile-menu__role profile-menu__role--active" type="button" onClick={() => setMenuOpen(false)}>
            <Icon name="user" />Администратор
          </button>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/student/courses')}>
            <Icon name="student" />Студент
          </button>
          <button className="profile-menu__role" type="button" onClick={() => navigate('/instructor/courses')}>
            <Icon name="teacher" />Инструктор
          </button>
          <button type="button" onClick={() => { setMenuOpen(false); onLogout() }}>
            <Icon name="logout" />Выйти
          </button>
        </div>
      )}
    </header>
  )
}

function CardsPage({ items, kind, onCreate, onOpen, openMenu, onMenuChange, onDelete }) {
  const isGroup = kind === 'groups'

  return (
    <>
      <div className="page-actions">
        <Button size="small" onClick={onCreate}>
          <span className="button-plus">＋</span>
          Создать {isGroup ? 'группу' : 'курс'}
        </Button>
      </div>
      <div className="cards-grid">
        {items.map((item, index) => (
          <article className="learning-card" key={item.id}>
            <button className="learning-card__open" type="button" onClick={() => onOpen(item)}>
              <div className={`learning-card__cover cover-${(index % 4) + 1}`}>
                <div className="server-rack"><i /><i /><i /><i /></div>
                <span>{isGroup ? 'GROUP' : 'COURSE'}</span>
              </div>
              <div className="learning-card__content">
                <div className="learning-card__heading">
                  <h2>{item.title}</h2>
                  <time>{item.date}</time>
                </div>
                <p>{item.description}</p>
              </div>
            </button>
            <button
              className="more-button"
              type="button"
              aria-label="Открыть меню"
              onClick={() => onMenuChange(openMenu === item.id ? null : item.id)}
            >
              •••
            </button>
            {openMenu === item.id && (
              <ContextMenu
                kind={kind}
                onClose={() => onMenuChange(null)}
                onDelete={() => onDelete(item)}
              />
            )}
          </article>
        ))}
      </div>
    </>
  )
}

function ContextMenu({ kind, onClose, onDelete }) {
  return (
    <div className="context-menu">
      {kind === 'courses' && (
        <button type="button" onClick={onClose}><Icon name="pin" />Назначить учителя</button>
      )}
      <button className="context-menu__edit" type="button" onClick={onClose}>
        <Icon name="edit" />Редактировать
      </button>
      <button type="button" onClick={onDelete}><Icon name="trash" />Удалить</button>
    </div>
  )
}

function DetailPage({ kind, item, courseTab, onTabChange, onAssign }) {
  const isCourse = kind === 'courses'

  return (
    <div className="detail-page">
      {isCourse && (
        <div className="detail-tabs">
          <button
            className={courseTab === 'teachers' ? 'active' : ''}
            type="button"
            onClick={() => onTabChange('teachers')}
          >
            Учителя
          </button>
          <button
            className={courseTab === 'students' ? 'active' : ''}
            type="button"
            onClick={() => onTabChange('students')}
          >
            Студенты
          </button>
        </div>
      )}
      {isCourse && courseTab === 'teachers' && (
        <div className="detail-action">
          <Button size="small" onClick={onAssign}><Icon name="pin" />Назначить учителя</Button>
        </div>
      )}
      <div className="breadcrumbs">
        {isCourse ? 'Курсы' : 'Группы'} <span>›</span> {item.title}
        {isCourse && <><span>›</span> {courseTab === 'teachers' ? 'Учителя' : 'Студенты'}</>}
      </div>
      <PeopleTable
        rows={isCourse && courseTab === 'teachers' ? people.slice(0, 2) : people}
        kind={isCourse && courseTab === 'teachers' ? 'courseTeachers' : 'students'}
      />
    </div>
  )
}

function PeoplePage({ kind, onAdd, onImport }) {
  const [format, setFormat] = useState('Все')
  const [filterOpen, setFilterOpen] = useState(false)
  const visiblePeople = format === 'Все' ? people : people.filter((person) => person.format === format)

  return (
    <div className="people-page">
      <div className={`people-toolbar ${kind === 'teachers' ? 'people-toolbar--end' : ''}`}>
        {kind === 'students' && (
          <div className="format-filter">
            <button type="button" onClick={() => setFilterOpen((value) => !value)}>
              <span>{format === 'Все' ? 'Формат обучения' : format}</span>
              <Icon name="chevron" />
            </button>
            {filterOpen && (
              <div className="format-filter__menu">
                {['Онлайн', 'Офлайн', 'Все'].map((value) => (
                  <button
                    className={format === value ? 'active' : ''}
                    type="button"
                    key={value}
                    onClick={() => {
                      setFormat(value)
                      setFilterOpen(false)
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="people-toolbar__actions">
          {kind === 'students' && (
            <Button variant="outline" size="small" onClick={onImport}>
              <Icon name="upload" />Импорт Excel
            </Button>
          )}
          <Button size="small" onClick={onAdd}>
            ＋ Добавить {kind === 'teachers' ? 'учителя' : 'студента'}
          </Button>
        </div>
      </div>
      <PeopleTable rows={visiblePeople} kind={kind} />
    </div>
  )
}

function PeopleTable({ rows, kind = 'students', onDelete }) {
  const teachers = kind === 'teachers'
  const courseTeachers = kind === 'courseTeachers'
  const instructorStudents = kind === 'instructorStudents'

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Имя Фамилия</th>
            {teachers || courseTeachers ? <th>Специализация</th> : <th>Группа</th>}
            {!courseTeachers && !teachers && <th>Формат обучения</th>}
            <th>Номер телефона</th>
            <th>E-mail</th>
            {!courseTeachers && <th>Пароль</th>}
            <th>{instructorStudents ? 'Удалить' : 'Действия'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((person) => (
            <tr key={person.id}>
              <td>{person.id}</td>
              <td>{person.name}</td>
              <td>{teachers || courseTeachers ? person.specialization : person.group}</td>
              {!courseTeachers && !teachers && <td>{person.format}</td>}
              <td>{person.phone}</td>
              <td>{person.email}</td>
              {!courseTeachers && <td>{person.password}</td>}
              <td>
                <div className="table-actions">
                  {!courseTeachers && !instructorStudents && <button type="button" aria-label="Посмотреть"><Icon name="eye" /></button>}
                  {!courseTeachers && !instructorStudents && <button type="button" aria-label="Редактировать"><Icon name="edit" /></button>}
                  <button type="button" aria-label="Удалить" onClick={() => onDelete?.(person)}><Icon name="trash" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PeopleModal({ kind, onClose }) {
  const [assignedTeacher, setAssignedTeacher] = useState('')
  const titles = {
    teacher: 'Добавление учителя',
    student: 'Добавить студента',
    import: 'Импорт Excel в БД',
    assign: 'Назначить учителя',
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="create-modal people-modal" onSubmit={(event) => { event.preventDefault(); onClose() }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="create-modal__header">{titles[kind]}</div>
        <div className="create-modal__body">
          {kind === 'import' ? (
            <>
              <select className="modal-control" required defaultValue="">
                <option value="" disabled>Группа</option>
                <option>JS-15-05</option>
                <option>Java-12</option>
              </select>
              <label className="file-control">
                <span>Выберите Excel файл для импорта</span>
                <input type="file" accept=".xls,.xlsx" />
                <b>Обзор...</b>
              </label>
            </>
          ) : kind === 'assign' ? (
            <div className="people-modal__fields">
              <div className="selected-teacher">
                <span>{assignedTeacher || 'Учитель не выбран'}</span>
                {assignedTeacher && <button type="button" onClick={() => setAssignedTeacher('')}>×</button>}
              </div>
              <select
                className="modal-control"
                required
                value={assignedTeacher}
                onChange={(event) => setAssignedTeacher(event.target.value)}
              >
                <option value="" disabled>Выберите учителя</option>
                {people.slice(0, 3).map((person) => <option key={person.id}>{person.name}</option>)}
              </select>
            </div>
          ) : (
            <div className="people-modal__fields">
              <Input aria-label="Имя" placeholder="Имя" required />
              <Input aria-label="Фамилия" placeholder="Фамилия" required />
              <Input aria-label="Телефон" placeholder="+996 ___ ___ ___" />
              <Input aria-label="Email" type="email" placeholder="Email" />
              {kind === 'teacher' ? (
                <>
                  <Input aria-label="Пароль" type="password" placeholder="Пароль" />
                  <Input aria-label="Специализация" placeholder="Специализация" />
                </>
              ) : (
                <>
                  <select className="modal-control" defaultValue=""><option value="" disabled>Группа</option><option>JS-15-05</option></select>
                  <select className="modal-control" defaultValue=""><option value="" disabled>Формат обучения</option><option>Онлайн</option><option>Офлайн</option></select>
                </>
              )}
            </div>
          )}
          <div className="create-modal__actions">
            <Button variant="outline" size="small" type="button" onClick={onClose}>Отмена</Button>
            <Button size="small" type="submit">Добавить</Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function ConfirmDialog({ title, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop modal-backdrop--top" role="presentation" onMouseDown={onCancel}>
      <div className="confirm-dialog" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <p>{title}</p>
        <div>
          <Button variant="outline" size="small" type="button" onClick={onCancel}>Отмена</Button>
          <Button variant="danger" size="small" type="button" onClick={onConfirm}>Удалить</Button>
        </div>
      </div>
    </div>
  )
}

function Toast({ type, children }) {
  return (
    <div className={`toast toast--${type}`} role="status">
      <span>{children}</span>
      <b>{type === 'success' ? '✓' : '!'}</b>
    </div>
  )
}

function CreateModal({ kind, onClose, onSubmit }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const isGroup = kind === 'groups'

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    onSubmit({
      title,
      description: description || 'Описание пока не добавлено.',
      date: '2026–2027',
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="create-modal" onSubmit={handleSubmit} onMouseDown={(event) => event.stopPropagation()}>
        <div className="create-modal__header">
          Создание {isGroup ? 'группы' : 'курса'}
        </div>
        <div className="create-modal__body">
          <label className="image-upload">
            <input type="file" accept="image/*" />
            <span className="image-upload__icon"><Icon name="image" /></span>
            <span>Нажмите на иконку чтобы<br />загрузить или перетащите фото</span>
          </label>
          <div className="create-modal__row">
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={`Название ${isGroup ? 'группы' : 'курса'}`}
              required
            />
            <Input type="date" aria-label="Дата" />
          </div>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={`Описание ${isGroup ? 'группы' : 'курса'}`}
          />
          <div className="create-modal__actions">
            <Button variant="outline" size="small" type="button" onClick={onClose}>Отмена</Button>
            <Button size="small" type="submit">Добавить</Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function Icon({ name }) {
  const paths = {
    groups: <><circle cx="12" cy="7" r="3" /><circle cx="5" cy="10" r="2" /><circle cx="19" cy="10" r="2" /><path d="M7 20v-4a5 5 0 0 1 10 0v4M2 19v-3a3 3 0 0 1 4-3M22 19v-3a3 3 0 0 0-4-3" /></>,
    screen: <><rect x="3" y="4" width="18" height="13" rx="1" /><path d="M9 21h6M12 17v4" /></>,
    teacher: <><circle cx="9" cy="7" r="3" /><path d="M3 20v-3a6 6 0 0 1 12 0v3M17 8h5M19.5 5.5v5" /></>,
    student: <><circle cx="9" cy="7" r="3" /><path d="M3 20v-3a6 6 0 0 1 12 0v3M17 13a5 5 0 0 1 4 5v2" /></>,
    user: <><circle cx="12" cy="8" r="3" /><path d="M6 19a6 6 0 0 1 12 0" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    edit: <><path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z" /><path d="m14 7 3 3" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" /></>,
    pin: <><path d="M8 3h8l-1 6 3 3H6l3-3-1-6ZM12 12v9" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="1" /><circle cx="9" cy="9" r="2" /><path d="m4 18 5-5 3 3 2-2 6 5" /></>,
    upload: <><path d="M12 16V4M7 9l5-5 5 5M5 14v6h14v-6" /></>,
    eye: <><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z" /><circle cx="12" cy="12" r="2.5" /></>,
    logout: <><path d="M10 5H4v14h6M14 8l4 4-4 4M8 12h10" /></>,
    bell: <><path d="M6 9a6 6 0 0 1 12 0v5l2 2H4l2-2V9ZM10 20h4" /></>,
    video: <><rect x="3" y="4" width="18" height="16" rx="1" /><path d="m10 9 5 3-5 3V9Z" /></>,
    presentation: <><rect x="3" y="4" width="18" height="13" rx="1" /><path d="M12 17v4M8 21h8" /></>,
    document: <><path d="M6 3h9l3 3v15H6V3Z" /><path d="M15 3v4h4" /></>,
    link: <><path d="M10 13a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.5-5.5l-2 2M14 11a4 4 0 0 0-6-.5l-3 3A4 4 0 0 0 10.5 19l2-2" /></>,
    test: <><path d="M7 4h10M8 3v4l-3 5a6 6 0 1 0 14 0l-3-5V3M7 14h10" /></>,
  }
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

export default App
