// --- DỮ LIỆU GIẢ LẬP (MOCK DATA) ---
const EXAMS = [
    { id: 1, title: 'Bài tập: HTML & CSS Cơ bản', type: 'Luyện tập', status: 'free', time: 5, questions: 3 },
    { id: 2, title: 'Kiểm tra Giữa kỳ: Javascript', type: 'Giữa kỳ', status: 'scheduled', time: 10, questions: 4 },
    { id: 3, title: 'Đề thi Cuối kỳ: ReactJS', type: 'Cuối kỳ', status: 'scheduled', time: 15, questions: 5 },
    { id: 4, title: 'Luyện tập: UI/UX Design', type: 'Luyện tập', status: 'free', time: 5, questions: 3 }
];

const QUESTIONS_DB = {
    1: [
        { id: 101, text: "Thẻ HTML nào dùng để tạo một liên kết?", options: ["<a>", "<link>", "<href>", "<nav>"], correct: 0 },
        { id: 102, text: "Thuộc tính nào đổi màu chữ trong CSS?", options: ["bg-color", "color", "text-color", "font-color"], correct: 1 },
        { id: 103, text: "HTML là viết tắt của?", options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlinks and Text", "Hyper Tool Markup"], correct: 0 }
    ],
    2: [
        { id: 201, text: "Từ khóa nào dùng để khai báo hằng số trong JS?", options: ["var", "let", "const", "static"], correct: 2 },
        { id: 202, text: "Cách gọi hàm 'myFunction'?", options: ["call myFunction()", "myFunction()", "call function myFunction", "myFunction"], correct: 1 },
        { id: 203, text: "Sự kiện click chuột trong JS là?", options: ["onchange", "onmouseover", "onmouseclick", "onclick"], correct: 3 },
        { id: 204, text: "DOM viết tắt của?", options: ["Document Object Model", "Data Object Model", "Document Oriented Model", "Data Oriented Model"], correct: 0 }
    ]
    // Dữ liệu mẫu (demo 2 bài thi đầu)
};

// --- QUẢN LÝ TRẠNG THÁI (STATE) ---
let isLoginMode = true;
let currentUser = null;
let currentExam = null;
let currentQuestions = [];
let userAnswers = {}; // { questionIndex: optionIndex }
let timerInterval;
let timeLeft = 0;

// --- DOM ELEMENTS ---
const pages = document.querySelectorAll('.page');
const authTitle = document.getElementById('auth-title');
const authForm = document.getElementById('auth-form');
const btnSubmitAuth = document.getElementById('btn-submit');
const authError = document.getElementById('auth-error');
const authSwitchLink = document.getElementById('auth-switch-link');
const authSwitchText = document.getElementById('auth-switch-text');

// Navigate function
function showPage(pageId) {
    pages.forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

// --- A. XỬ LÝ ĐĂNG NHẬP / ĐĂNG KÝ ---
authSwitchLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    document.getElementById('group-fullname').style.display = isLoginMode ? 'none' : 'block';
    document.getElementById('group-email').style.display = isLoginMode ? 'none' : 'block';
    document.getElementById('group-repassword').style.display = isLoginMode ? 'none' : 'block';
    
    authTitle.innerText = isLoginMode ? 'Đăng Nhập' : 'Đăng Ký Tài Khoản';
    btnSubmitAuth.innerText = isLoginMode ? 'Đăng Nhập' : 'Đăng Ký';
    authSwitchText.innerText = isLoginMode ? 'Chưa có tài khoản?' : 'Đã có tài khoản?';
    authSwitchLink.innerText = isLoginMode ? 'Đăng ký ngay' : 'Đăng nhập';
    authError.innerText = '';
    authForm.reset();
});

authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    authError.innerText = '';
    
    const username = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value;
    
    if (isLoginMode) {
        // Mock Login
        if (username && pass) {
            currentUser = { username: username, name: username };
            loginSuccess();
        } else {
            authError.innerText = 'Vui lòng nhập đầy đủ thông tin!';
        }
    } else {
        // Mock Register
        const repass = document.getElementById('repassword').value;
        const fullname = document.getElementById('fullname').value.trim();
        const email = document.getElementById('email').value.trim();
        
        if (!fullname || !email || !username || !pass) {
            authError.innerText = 'Vui lòng điền đầy đủ các trường!';
            return;
        }
        if (pass !== repass) {
            authError.innerText = 'Mật khẩu xác nhận không khớp!';
            return;
        }
        alert('Đăng ký thành công! Đang đăng nhập...');
        currentUser = { username: username, name: fullname };
        loginSuccess();
    }
});

function loginSuccess() {
    document.getElementById('display-name').innerText = `Xin chào, ${currentUser.name}`;
    showPage('home-page');
    renderExams(EXAMS);
}

document.getElementById('btn-logout').addEventListener('click', () => {
    currentUser = null;
    authForm.reset();
    showPage('auth-page');
});

// --- B. TRANG CHÍNH (RENDER EXAMS) ---
function renderExams(examArray) {
    const list = document.getElementById('exam-list');
    list.innerHTML = '';
    examArray.forEach(exam => {
        const badgeClass = exam.status === 'free' ? 'free' : 'scheduled';
        const statusText = exam.status === 'free' ? 'Truy cập tự do' : 'Có thời hạn';
        
        const card = document.createElement('div');
        card.className = 'exam-card';
        card.innerHTML = `
            <span class="badge ${badgeClass}">${statusText}</span>
            <h4>${exam.title}</h4>
            <div class="exam-meta">
                <p><i class="fas fa-list-ul"></i> Loại: ${exam.type}</p>
                <p><i class="fas fa-question-circle"></i> Số câu: ${exam.questions}</p>
                <p><i class="fas fa-clock"></i> Thời gian: ${exam.time} phút</p>
            </div>
            <button class="btn btn-primary" style="width:100%" onclick="startExam(${exam.id})">Bắt Đầu Làm Bài</button>
        `;
        list.appendChild(card);
    });
}

// Lọc và Tìm kiếm
document.getElementById('search-exam').addEventListener('input', filterExams);
document.getElementById('filter-status').addEventListener('change', filterExams);

function filterExams() {
    const searchVal = document.getElementById('search-exam').value.toLowerCase();
    const statusVal = document.getElementById('filter-status').value;
    
    const filtered = EXAMS.filter(exam => {
        const matchTitle = exam.title.toLowerCase().includes(searchVal);
        const matchStatus = statusVal === 'all' || exam.status === statusVal;
        return matchTitle && matchStatus;
    });
    renderExams(filtered);
}

// --- C. TRANG BÀI THI ---
function startExam(id) {
    currentExam = EXAMS.find(e => e.id === id);
    currentQuestions = QUESTIONS_DB[id] || [];
    
    if (currentQuestions.length === 0) {
        alert("Bài thi này đang cập nhật dữ liệu câu hỏi. Vui lòng chọn bài 1 hoặc 2.");
        return;
    }

    userAnswers = {};
    document.getElementById('quiz-title').innerText = currentExam.title;
    
    renderQuestions();
    showPage('quiz-page');
    
    // Khởi tạo thời gian (đổi ra giây)
    timeLeft = currentExam.time * 60;
    updateTimerUI();
    clearInterval(timerInterval);
    timerInterval = setInterval(handleTimer, 1000);
}

function renderQuestions() {
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    
    currentQuestions.forEach((q, qIndex) => {
        const qDiv = document.createElement('div');
        qDiv.className = 'question-card';
        
        let optionsHtml = '';
        q.options.forEach((opt, oIndex) => {
            optionsHtml += `
                <label class="option-label" id="label-${qIndex}-${oIndex}">
                    <input type="radio" name="q${qIndex}" value="${oIndex}" onchange="selectAnswer(${qIndex}, ${oIndex})">
                    ${opt}
                </label>
            `;
        });
        
        qDiv.innerHTML = `
            <div class="question-title">Câu ${qIndex + 1}: ${q.text}</div>
            <div class="options-group">${optionsHtml}</div>
        `;
        container.appendChild(qDiv);
    });
}

function selectAnswer(qIndex, oIndex) {
    userAnswers[qIndex] = oIndex;
    // Đổi style cho option được chọn
    const labels = document.querySelectorAll(`input[name="q${qIndex}"]`);
    labels.forEach(radio => {
        radio.parentElement.classList.remove('selected');
    });
    document.getElementById(`label-${qIndex}-${oIndex}`).classList.add('selected');
}

function handleTimer() {
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        alert('Hết giờ! Bài làm của bạn sẽ được nộp tự động.');
        submitQuiz();
    } else {
        timeLeft--;
        updateTimerUI();
    }
}

function updateTimerUI() {
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    document.getElementById('time-left').innerText = `${m}:${s}`;
}

document.getElementById('btn-submit-quiz').addEventListener('click', () => {
    if(confirm('Bạn có chắc chắn muốn nộp bài?')) {
        clearInterval(timerInterval);
        submitQuiz();
    }
});

// --- D. TRANG KẾT QUẢ ---
function submitQuiz() {
    let correct = 0;
    let wrong = 0;
    let skip = 0;
    const total = currentQuestions.length;

    currentQuestions.forEach((q, index) => {
        if (userAnswers[index] === undefined) {
            skip++;
        } else if (userAnswers[index] === q.correct) {
            correct++;
        } else {
            wrong++;
        }
    });

    const score = ((correct / total) * 10).toFixed(1); // Điểm hệ 10

    // Cập nhật UI kết quả
    document.getElementById('score-text').innerText = `${score}/10`;
    document.getElementById('stat-correct').innerText = correct;
    document.getElementById('stat-wrong').innerText = wrong;
    document.getElementById('stat-skip').innerText = skip;

    renderReview();
    showPage('result-page');
}

function renderReview() {
    const container = document.getElementById('review-container');
    container.innerHTML = '';

    currentQuestions.forEach((q, index) => {
        const userAns = userAnswers[index];
        const isCorrect = userAns === q.correct;
        const isSkip = userAns === undefined;
        
        let cardClass = isSkip ? '' : (isCorrect ? 'correct-card' : 'wrong-card');
        
        const card = document.createElement('div');
        card.className = `review-card ${cardClass}`;
        
        let headerText = `Câu ${index + 1}: ${q.text}`;
        if (isSkip) headerText += ` <span style="color:#757575; font-size:14px;">(Bỏ qua)</span>`;
        else if (isCorrect) headerText += ` <i class="fas fa-check" style="color:var(--correct-color)"></i>`;
        else headerText += ` <i class="fas fa-times" style="color:var(--wrong-color)"></i>`;

        let optionsHtml = '';
        q.options.forEach((opt, oIndex) => {
            let optClass = 'review-option';
            if (oIndex === q.correct) optClass += ' is-correct'; // Đáp án đúng luôn tô xanh
            else if (oIndex === userAns && !isCorrect) optClass += ' is-wrong'; // Đáp án sai người dùng chọn tô đỏ
            
            optionsHtml += `<div class="${optClass}">${opt}</div>`;
        });

        card.innerHTML = `
            <h4>${headerText}</h4>
            <div style="margin-top:10px;">${optionsHtml}</div>
        `;
        container.appendChild(card);
    });
}

document.getElementById('btn-back-home').addEventListener('click', () => {
    currentExam = null;
    currentQuestions = [];
    userAnswers = {};
    showPage('home-page');
});