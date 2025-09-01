// Study Tracker App - Main JavaScript File
class StudyTracker {
    constructor() {
        this.currentUser = null;
        this.isAdmin = false;
        this.users = this.loadData('users') || [];
        this.tasks = this.loadData('tasks') || [];
        this.achievements = this.loadData('achievements') || [];
        this.rewards = this.loadData('rewards') || [];
        this.redeemedRewards = this.loadData('redeemedRewards') || [];
        this.stats = this.loadData('stats') || {
            totalPoints: 0,
            completedTasks: 0,
            streakDays: 0,
            totalEarned: 0
        };
        this.currentDate = new Date().toDateString();
        this.lastActiveDate = this.loadData('lastActiveDate');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderUserSelection();
        this.checkForNewDay();
    }

    setupEventListeners() {
        // User selection
        document.getElementById('addUserBtn').addEventListener('click', () => this.addUser());
        document.getElementById('backToUsers').addEventListener('click', () => this.showUserSelection());
        document.getElementById('adminAccessBtn').addEventListener('click', () => this.showAdminLogin());
        document.getElementById('adminExitBtn').addEventListener('click', () => this.exitAdmin());
        document.getElementById('rewardsBtn').addEventListener('click', () => this.showRewardsScreen());
        document.getElementById('backToMainBtn').addEventListener('click', () => this.showMainApp());
        
        // Task modal
        document.getElementById('addTaskBtn').addEventListener('click', () => this.showModal());
        document.getElementById('closeModal').addEventListener('click', () => this.hideModal());
        document.getElementById('taskForm').addEventListener('submit', (e) => this.handleTaskSubmit(e));
        
        // Reward modal
        document.getElementById('addRewardBtn').addEventListener('click', () => this.showRewardModal());
        document.getElementById('closeRewardModal').addEventListener('click', () => this.hideRewardModal());
        document.getElementById('rewardForm').addEventListener('submit', (e) => this.handleRewardSubmit(e));
        document.getElementById('rewardImage').addEventListener('change', (e) => this.handleImagePreview(e));
        
        // Admin panel
        this.setupAdminAccess();
        
        // Close modal when clicking outside
        document.getElementById('taskModal').addEventListener('click', (e) => {
            if (e.target.id === 'taskModal') {
                this.hideModal();
            }
        });
        
        document.getElementById('rewardModal').addEventListener('click', (e) => {
            if (e.target.id === 'rewardModal') {
                this.hideRewardModal();
            }
        });
    }

    setupAdminAccess() {
        // Check for admin access in URL
        const urlParams = new URLSearchParams(window.location.search);
        const adminKey = urlParams.get('admin');
        
        if (adminKey === 'sulhere') {
            this.isAdmin = true;
            this.showAdminPanel();
        }

        // Admin panel buttons
        document.getElementById('addStudentBtn').addEventListener('click', () => this.addStudent());
        document.getElementById('resetDataBtn').addEventListener('click', () => this.resetAllData());
        document.getElementById('exportDataBtn').addEventListener('click', () => this.exportData());
    }

    showAdminLogin() {
        const password = prompt('أدخل كلمة مرور الإدمن:');
        if (password === 'sulhere') {
            this.isAdmin = true;
            this.showNotification('تم تسجيل الدخول كإدمن بنجاح!', 'success');
            // Hide admin button and show admin features
            document.getElementById('adminAccessBtn').style.display = 'none';
        } else if (password !== null) {
            this.showNotification('كلمة المرور غير صحيحة!', 'error');
        }
    }

    exitAdmin() {
        if (confirm('هل تريد الخروج من وضع الإدمن؟')) {
            this.isAdmin = false;
            this.showNotification('تم الخروج من وضع الإدمن', 'success');
            // Show admin button again
            document.getElementById('adminAccessBtn').style.display = 'flex';
            // Hide admin exit button and rewards button
            document.getElementById('adminExitBtn').style.display = 'none';
            document.getElementById('rewardsBtn').style.display = 'none';
            // Refresh tasks to hide admin controls
            this.renderTasks();
        }
    }

    showRewardsScreen() {
        document.getElementById('mainAppScreen').style.display = 'none';
        document.getElementById('rewardsScreen').style.display = 'flex';
        this.renderRewards();
    }



    // User Selection Methods
    renderUserSelection() {
        const container = document.getElementById('usersGrid');
        
        if (this.users.length === 0) {
            container.innerHTML = `
                <div class="empty-users">
                    <i class="fas fa-user-plus" style="font-size: 3rem; color: rgba(255,255,255,0.7); margin-bottom: 15px;"></i>
                    <p style="color: rgba(255,255,255,0.9); text-align: center; font-size: 1.1rem;">لا يوجد مستخدمين بعد. أضف أول مستخدم!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.users.map(user => `
            <div class="user-card">
                <div class="user-avatar" onclick="studyTracker.selectUser('${user.id}')">
                    ${user.photo ? `<img src="${user.photo}" alt="${user.name}" class="user-photo">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="user-info" onclick="studyTracker.selectUser('${user.id}')">
                    <div class="user-name">${user.name}</div>
                    <div class="user-stats">
                        <div>${user.totalPoints || 0} نقطة</div>
                        <div>${user.completedTasks || 0} مهمة مكتملة</div>
                    </div>
                </div>
                <div class="user-actions">
                    <button class="edit-photo-btn" onclick="studyTracker.uploadUserPhoto('${user.id}')" title="تغيير الصورة">
                        <i class="fas fa-camera"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    selectUser(userId) {
        this.currentUser = this.users.find(u => u.id === userId);
        if (this.currentUser) {
            this.loadUserData();
            this.showMainApp();
        }
    }

    addUser() {
        const name = prompt('أدخل اسم المستخدم الجديد:');
        if (name && name.trim()) {
            const user = {
                id: Date.now().toString(),
                name: name.trim(),
                totalPoints: 0,
                completedTasks: 0,
                streakDays: 0,
                photo: null,
                createdAt: new Date().toISOString()
            };
            this.users.push(user);
            this.saveData('users', this.users);
            this.renderUserSelection();
            this.showNotification('تم إضافة المستخدم بنجاح!', 'success');
            
            // Ask for photo upload
            this.uploadUserPhoto(user.id);
        }
    }

    uploadUserPhoto(userId) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const user = this.users.find(u => u.id === userId);
                    if (user) {
                        user.photo = e.target.result;
                        this.saveData('users', this.users);
                        this.renderUserSelection();
                    }
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }

    showUserSelection() {
        document.getElementById('userSelectionScreen').style.display = 'flex';
        document.getElementById('mainAppScreen').style.display = 'none';
        this.currentUser = null;
    }

    showMainApp() {
        document.getElementById('userSelectionScreen').style.display = 'none';
        document.getElementById('mainAppScreen').style.display = 'block';
        this.updateStreak();
        this.renderTasks();
        this.renderAchievements();
        this.renderRewards();
        this.updateStats();
        this.updateProgress();
        this.renderWeeklyChart();
        
        // Show admin exit button if in admin mode
        if (this.isAdmin) {
            document.getElementById('adminExitBtn').style.display = 'flex';
            document.getElementById('rewardsBtn').style.display = 'flex';
        }
    }

    loadUserData() {
        if (!this.currentUser) return;
        
        // Load user-specific data
        this.tasks = this.loadData(`tasks_${this.currentUser.id}`) || [];
        this.achievements = this.loadData(`achievements_${this.currentUser.id}`) || [];
        this.redeemedRewards = this.loadData(`redeemedRewards_${this.currentUser.id}`) || [];
        this.stats = this.loadData(`stats_${this.currentUser.id}`) || {
            totalPoints: 0,
            completedTasks: 0,
            streakDays: 0,
            totalEarned: 0
        };
    }

    showModal() {
        if (!this.isAdmin) {
            this.showNotification('غير مسموح لك بإضافة أو تعديل المهام!', 'error');
            return;
        }
        
        document.getElementById('taskModal').classList.add('show');
        document.getElementById('taskTitle').focus();
    }

    hideModal() {
        document.getElementById('taskModal').classList.remove('show');
        document.getElementById('taskForm').reset();
        
        // Reset form to add mode
        const form = document.getElementById('taskForm');
        const submitBtn = form.querySelector('.submit-btn');
        const modalTitle = document.querySelector('.modal-header h3');
        
        modalTitle.textContent = 'إضافة مهمة جديدة';
        submitBtn.textContent = 'إضافة المهمة';
        delete form.dataset.editingTaskId;
    }

    handleTaskSubmit(e) {
        e.preventDefault();
        
        if (!this.isAdmin) {
            this.showNotification('غير مسموح لك بإضافة أو تعديل المهام!', 'error');
            return;
        }
        
        const title = document.getElementById('taskTitle').value;
        const points = parseInt(document.getElementById('taskPoints').value);
        const category = document.getElementById('taskCategory').value;
        
        const form = document.getElementById('taskForm');
        const editingTaskId = form.dataset.editingTaskId;
        
        if (editingTaskId) {
            // Edit existing task
            const taskIndex = this.tasks.findIndex(t => t.id == editingTaskId);
            if (taskIndex !== -1) {
                const oldTask = this.tasks[taskIndex];
                const oldPoints = oldTask.points;
                
                // Update task
                this.tasks[taskIndex] = {
                    ...oldTask,
                    title,
                    points,
                    category
                };
                
                // Adjust points if task was completed
                if (oldTask.completed) {
                    this.stats.totalPoints = this.stats.totalPoints - oldPoints + points;
                    this.stats.totalEarned = this.stats.totalEarned - oldPoints + points;
                }
                
                this.saveData('tasks', this.tasks);
                this.saveData('stats', this.stats);
                this.renderTasks();
                this.updateStats();
                this.updateProgress();
                this.renderWeeklyChart();
                
                this.showNotification('تم تعديل المهمة بنجاح!', 'success');
            }
        } else {
            // Add new task
            const task = {
                id: Date.now(),
                title,
                points,
                category,
                completed: false,
                createdAt: new Date().toISOString(),
                completedAt: null
            };
            
            this.tasks.push(task);
            this.saveData('tasks', this.tasks);
            this.renderTasks();
            this.updateProgress();
            this.renderWeeklyChart();
            
            this.showNotification('تم إضافة المهمة بنجاح!', 'success');
        }
        
        this.hideModal();
    }

    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const todayTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.createdAt).toDateString();
            return taskDate === this.currentDate;
        });

        if (todayTasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list" style="font-size: 3rem; color: #ccc; margin-bottom: 15px;"></i>
                    <p style="color: #666; text-align: center;">لا توجد مهام لليوم. أضف أول مهمة!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = todayTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="studyTracker.toggleTask(${task.id})">
                    ${task.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-category">${task.category}</div>
                </div>
                <div class="task-points">
                    <i class="fas fa-star"></i>
                    ${task.points}
                </div>
                ${this.isAdmin ? `
                    <div class="task-actions">
                        <button class="edit-task-btn" onclick="studyTracker.editTask(${task.id})" title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-task-btn" onclick="studyTracker.deleteTask(${task.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        if (task.completed) {
            this.stats.totalPoints += task.points;
            this.stats.completedTasks += 1;
            this.stats.totalEarned += task.points;
            
            // Check for achievements
            this.checkAchievements(task);
            
            // Show completion animation
            this.showNotification(`+${task.points} نقطة مكتسبة!`, 'success');
        } else {
            this.stats.totalPoints -= task.points;
            this.stats.completedTasks -= 1;
            this.stats.totalEarned -= task.points;
        }

        this.saveData('tasks', this.tasks);
        this.saveData('stats', this.stats);
        this.renderTasks();
        this.updateStats();
        this.updateProgress();
    }

    editTask(taskId) {
        if (!this.isAdmin) return;
        
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        // Fill the form with existing task data
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskPoints').value = task.points;
        document.getElementById('taskCategory').value = task.category;
        
        // Change form to edit mode
        const form = document.getElementById('taskForm');
        const submitBtn = form.querySelector('.submit-btn');
        const modalTitle = document.querySelector('.modal-header h3');
        
        modalTitle.textContent = 'تعديل المهمة';
        submitBtn.textContent = 'حفظ التعديلات';
        
        // Store the task ID for editing
        form.dataset.editingTaskId = taskId;
        
        this.showModal();
    }

    deleteTask(taskId) {
        if (!this.isAdmin) return;
        
        if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
            const taskIndex = this.tasks.findIndex(t => t.id === taskId);
            if (taskIndex !== -1) {
                const task = this.tasks[taskIndex];
                
                // If task was completed, subtract points
                if (task.completed) {
                    this.stats.totalPoints -= task.points;
                    this.stats.completedTasks -= 1;
                    this.stats.totalEarned -= task.points;
                }
                
                this.tasks.splice(taskIndex, 1);
                this.saveData('tasks', this.tasks);
                this.saveData('stats', this.stats);
                this.renderTasks();
                this.updateStats();
                this.updateProgress();
                this.renderWeeklyChart();
                
                this.showNotification('تم حذف المهمة بنجاح!', 'success');
            }
        }
    }

    // Reward Methods
    showRewardModal() {
        if (!this.isAdmin) {
            this.showNotification('غير مسموح لك بإضافة أو تعديل المكافآت!', 'error');
            return;
        }
        
        document.getElementById('rewardModal').classList.add('show');
        document.getElementById('rewardTitle').focus();
    }

    hideRewardModal() {
        document.getElementById('rewardModal').classList.remove('show');
        document.getElementById('rewardForm').reset();
        document.getElementById('imagePreview').style.display = 'none';
    }

    handleImagePreview(e) {
        const file = e.target.files[0];
        const preview = document.getElementById('imagePreview');
        const previewImg = document.getElementById('previewImg');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            preview.style.display = 'none';
        }
    }

    handleRewardSubmit(e) {
        e.preventDefault();
        
        if (!this.isAdmin) {
            this.showNotification('غير مسموح لك بإضافة أو تعديل المكافآت!', 'error');
            return;
        }
        
        const title = document.getElementById('rewardTitle').value;
        const description = document.getElementById('rewardDescription').value;
        const points = parseInt(document.getElementById('rewardPoints').value);
        const category = document.getElementById('rewardCategory').value;
        const imageFile = document.getElementById('rewardImage').files[0];
        
        let imageData = null;
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imageData = e.target.result;
                this.saveReward(title, description, points, category, imageData);
            };
            reader.readAsDataURL(imageFile);
        } else {
            this.saveReward(title, description, points, category, null);
        }
    }

    saveReward(title, description, points, category, imageData) {
        const reward = {
            id: Date.now(),
            title,
            description,
            points,
            category,
            image: imageData,
            createdAt: new Date().toISOString()
        };
        
        this.rewards.push(reward);
        this.saveData('rewards', this.rewards);
        this.renderRewards();
        this.hideRewardModal();
        
        this.showNotification('تم إضافة المكافأة بنجاح!', 'success');
    }

    renderRewards() {
        const container = document.getElementById('rewardsContainer');
        
        if (this.rewards.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-gift" style="font-size: 3rem; color: #ccc; margin-bottom: 15px;"></i>
                    <p style="color: #666; text-align: center;">لا توجد مكافآت متاحة. أضف أول مكافأة!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.rewards.map(reward => {
            const isRedeemed = this.redeemedRewards.some(r => r.rewardId === reward.id);
            const canRedeem = this.stats.totalPoints >= reward.points && !isRedeemed;
            
            return `
                <div class="reward-item ${isRedeemed ? 'redeemed' : ''}">
                    <div class="reward-icon">
                        ${reward.image ? 
                            `<img src="${reward.image}" alt="${reward.title}" class="reward-image">` :
                            `<i class="${this.getRewardIcon(reward.category)}"></i>`
                        }
                    </div>
                    <div class="reward-content">
                        <div class="reward-title">${reward.title}</div>
                        <div class="reward-description">${reward.description}</div>
                        <div class="reward-category">${this.getRewardCategoryName(reward.category)}</div>
                    </div>
                    <div class="reward-points">
                        <i class="fas fa-star"></i>
                        ${reward.points}
                    </div>
                    <div class="reward-actions">
                        ${isRedeemed ? 
                            '<div class="redeemed-badge">تم الاستبدال</div>' :
                            `<button class="redeem-btn" ${!canRedeem ? 'disabled' : ''} onclick="studyTracker.redeemReward(${reward.id})">
                                <i class="fas fa-gift"></i>
                                استبدال
                            </button>`
                        }
                        ${this.isAdmin ? `
                            <div class="reward-admin-actions">
                                <button class="reward-edit-btn" onclick="studyTracker.editReward(${reward.id})" title="تعديل">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="reward-delete-btn" onclick="studyTracker.deleteReward(${reward.id})" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    getRewardIcon(category) {
        const icons = {
            toy: 'fas fa-gamepad',
            treat: 'fas fa-candy-cane',
            activity: 'fas fa-running',
            privilege: 'fas fa-crown',
            other: 'fas fa-gift'
        };
        return icons[category] || 'fas fa-gift';
    }

    getRewardCategoryName(category) {
        const names = {
            toy: 'لعبة',
            treat: 'حلوى',
            activity: 'نشاط',
            privilege: 'امتياز',
            other: 'أخرى'
        };
        return names[category] || 'أخرى';
    }

    redeemReward(rewardId) {
        const reward = this.rewards.find(r => r.id === rewardId);
        if (!reward) return;

        if (this.stats.totalPoints < reward.points) {
            this.showNotification('نقاطك غير كافية لاستبدال هذه المكافأة!', 'error');
            return;
        }

        if (confirm(`هل تريد استبدال "${reward.title}" مقابل ${reward.points} نقطة؟`)) {
            // Deduct points
            this.stats.totalPoints -= reward.points;
            
            // Add to redeemed rewards
            const redeemedReward = {
                rewardId: reward.id,
                redeemedAt: new Date().toISOString(),
                pointsUsed: reward.points
            };
            this.redeemedRewards.push(redeemedReward);
            
            // Save data
            this.saveData('stats', this.stats);
            this.saveData('redeemedRewards', this.redeemedRewards);
            
            // Update UI
            this.renderRewards();
            this.updateStats();
            
            this.showNotification(`تم استبدال "${reward.title}" بنجاح!`, 'success');
        }
    }

    editReward(rewardId) {
        if (!this.isAdmin) return;
        
        const reward = this.rewards.find(r => r.id === rewardId);
        if (!reward) return;

        // Fill the form with existing reward data
        document.getElementById('rewardTitle').value = reward.title;
        document.getElementById('rewardDescription').value = reward.description;
        document.getElementById('rewardPoints').value = reward.points;
        document.getElementById('rewardCategory').value = reward.category;
        
        // Show existing image if available
        if (reward.image) {
            const preview = document.getElementById('imagePreview');
            const previewImg = document.getElementById('previewImg');
            previewImg.src = reward.image;
            preview.style.display = 'block';
        }
        
        // Change form to edit mode
        const form = document.getElementById('rewardForm');
        const submitBtn = form.querySelector('.submit-btn');
        const modalTitle = document.querySelector('#rewardModal .modal-header h3');
        
        modalTitle.textContent = 'تعديل المكافأة';
        submitBtn.textContent = 'حفظ التعديلات';
        
        // Store the reward ID for editing
        form.dataset.editingRewardId = rewardId;
        
        this.showRewardModal();
    }

    deleteReward(rewardId) {
        if (!this.isAdmin) return;
        
        if (confirm('هل أنت متأكد من حذف هذه المكافأة؟')) {
            const rewardIndex = this.rewards.findIndex(r => r.id === rewardId);
            if (rewardIndex !== -1) {
                this.rewards.splice(rewardIndex, 1);
                this.saveData('rewards', this.rewards);
                this.renderRewards();
                
                this.showNotification('تم حذف المكافأة بنجاح!', 'success');
            }
        }
    }

    checkAchievements(task) {
        const newAchievements = [];

        // First task achievement
        if (this.stats.completedTasks === 1) {
            newAchievements.push({
                id: 'first_task',
                title: 'البداية!',
                description: 'أكملت أول مهمة',
                icon: 'fas fa-star',
                earnedAt: new Date().toISOString()
            });
        }

        // 5 tasks achievement
        if (this.stats.completedTasks === 5) {
            newAchievements.push({
                id: 'five_tasks',
                title: 'نار!',
                description: 'أكملت 5 مهام في يوم واحد',
                icon: 'fas fa-fire',
                earnedAt: new Date().toISOString()
            });
        }

        // 100 points achievement
        if (this.stats.totalEarned >= 100 && !this.achievements.find(a => a.id === 'hundred_points')) {
            newAchievements.push({
                id: 'hundred_points',
                title: 'نادي المئة',
                description: 'حصلت على 100 نقطة إجمالي',
                icon: 'fas fa-trophy',
                earnedAt: new Date().toISOString()
            });
        }

        // Category-specific achievements
        const categoryCount = this.tasks.filter(t => t.completed && t.category === task.category).length;
        if (categoryCount === 3 && !this.achievements.find(a => a.id === `${task.category}_master`)) {
            const categoryNames = {
                study: 'دراسة',
                homework: 'واجب منزلي',
                reading: 'قراءة',
                exercise: 'تمارين',
                other: 'أخرى'
            };
            newAchievements.push({
                id: `${task.category}_master`,
                title: `خبير ${categoryNames[task.category]}`,
                description: `أكملت 3 مهام ${categoryNames[task.category]}`,
                icon: this.getCategoryIcon(task.category),
                earnedAt: new Date().toISOString()
            });
        }

        // Add new achievements
        newAchievements.forEach(achievement => {
            this.achievements.unshift(achievement);
            this.showAchievementNotification(achievement);
        });

        if (newAchievements.length > 0) {
            this.saveData('achievements', this.achievements);
            this.renderAchievements();
        }
    }

    getCategoryIcon(category) {
        const icons = {
            study: 'fas fa-book',
            homework: 'fas fa-pencil-alt',
            reading: 'fas fa-book-open',
            exercise: 'fas fa-dumbbell',
            other: 'fas fa-tasks'
        };
        return icons[category] || 'fas fa-tasks';
    }

    renderAchievements() {
        const container = document.getElementById('achievementsContainer');
        const recentAchievements = this.achievements.slice(0, 5);

        if (recentAchievements.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-trophy" style="font-size: 2rem; color: #ccc; margin-bottom: 10px;"></i>
                    <p style="color: #666; text-align: center; font-size: 0.9rem;">أكمل المهام لكسب الإنجازات!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = recentAchievements.map(achievement => `
            <div class="achievement-item">
                <div class="achievement-icon">
                    <i class="${achievement.icon}"></i>
                </div>
                <div class="achievement-text">
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        document.getElementById('totalPoints').textContent = this.stats.totalPoints;
        document.getElementById('completedTasks').textContent = this.stats.completedTasks;
        document.getElementById('streakDays').textContent = this.stats.streakDays;
        document.getElementById('totalEarned').textContent = this.stats.totalEarned;
    }

    updateProgress() {
        const todayTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.createdAt).toDateString();
            return taskDate === this.currentDate;
        });

        const completedToday = todayTasks.filter(task => task.completed).length;
        const totalToday = todayTasks.length;
        const percentage = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

        document.getElementById('progressFill').style.width = `${percentage}%`;
        document.getElementById('progressText').textContent = `${percentage}% مكتمل`;
    }

    renderWeeklyChart() {
        const canvas = document.getElementById('weeklyChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;

        // Get last 7 days data
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toDateString());
        }

        // Calculate daily progress
        const dailyProgress = last7Days.map(date => {
            const dayTasks = this.tasks.filter(task => {
                const taskDate = new Date(task.createdAt).toDateString();
                return taskDate === date;
            });
            const completed = dayTasks.filter(task => task.completed).length;
            const total = dayTasks.length;
            return total > 0 ? Math.round((completed / total) * 100) : 0;
        });

        // Draw chart
        this.drawBarChart(ctx, canvas, dailyProgress, last7Days);
    }

    drawBarChart(ctx, canvas, data, labels) {
        const padding = 40;
        const chartWidth = canvas.width - (padding * 2);
        const chartHeight = canvas.height - (padding * 2);
        const barWidth = chartWidth / data.length;
        const maxValue = Math.max(...data, 100);

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw bars
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + (index * barWidth) + (barWidth * 0.1);
            const y = padding + chartHeight - barHeight;
            const width = barWidth * 0.8;

            // Bar color based on value
            const color = value >= 80 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444';
            
            ctx.fillStyle = color;
            ctx.fillRect(x, y, width, barHeight);

            // Draw value text
            ctx.fillStyle = '#374151';
            ctx.font = '12px Cairo';
            ctx.textAlign = 'center';
            ctx.fillText(`${value}%`, x + width/2, y - 5);

            // Draw day label
            const dayNames = ['أحد', 'اثن', 'ثلث', 'أرب', 'خمس', 'جمعة', 'سبت'];
            const dayIndex = new Date(labels[index]).getDay();
            ctx.fillText(dayNames[dayIndex], x + width/2, canvas.height - 10);
        });

        // Draw grid lines
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + chartWidth, y);
            ctx.stroke();
        }
    }

    updateStreak() {
        if (this.lastActiveDate) {
            const lastDate = new Date(this.lastActiveDate);
            const today = new Date();
            const diffTime = today - lastDate;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                this.stats.streakDays += 1;
            } else if (diffDays > 1) {
                this.stats.streakDays = 1;
            }
        } else {
            this.stats.streakDays = 1;
        }

        this.lastActiveDate = this.currentDate;
        this.saveData('lastActiveDate', this.lastActiveDate);
        this.saveData('stats', this.stats);
    }

    checkForNewDay() {
        const today = new Date().toDateString();
        if (this.currentDate !== today) {
            this.currentDate = today;
            this.updateStreak();
            this.renderTasks();
            this.updateProgress();
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let backgroundColor;
        switch(type) {
            case 'success':
                backgroundColor = '#10b981';
                break;
            case 'error':
                backgroundColor = '#ef4444';
                break;
            default:
                backgroundColor = '#7c3aed';
        }
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${backgroundColor};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 3000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            font-weight: 500;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
            color: #333;
            padding: 25px;
            border-radius: 20px;
            box-shadow: 0 8px 25px rgba(0,0,0,0.3);
            z-index: 3000;
            text-align: center;
            animation: bounce 0.6s ease;
            max-width: 300px;
        `;
        
        notification.innerHTML = `
            <div style="font-size: 2rem; margin-bottom: 10px;">
                <i class="${achievement.icon}"></i>
            </div>
            <h3 style="margin-bottom: 5px; font-size: 1.2rem;">إنجاز جديد!</h3>
            <h4 style="margin-bottom: 5px; color: #ff6b6b;">${achievement.title}</h4>
            <p style="font-size: 0.9rem; color: #666;">${achievement.description}</p>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 4000);
    }

    // Admin Panel Functions
    showAdminPanel() {
        document.getElementById('adminPanel').style.display = 'flex';
        this.renderStudentList();
    }

    hideAdminPanel() {
        document.getElementById('adminPanel').style.display = 'none';
    }

    renderStudentList() {
        const students = this.loadData('students') || [];
        const container = document.getElementById('studentList');
        
        if (students.length === 0) {
            container.innerHTML = '<p style="color: #666; text-align: center;">No students added yet.</p>';
            return;
        }

        container.innerHTML = students.map(student => `
            <div class="student-item" style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin-bottom: 5px;">${student.name}</h4>
                    <p style="color: #666; font-size: 0.9rem;">Points: ${student.points || 0}</p>
                </div>
                <button class="admin-btn danger" onclick="studyTracker.removeStudent('${student.id}')" style="padding: 8px 12px; font-size: 0.9rem;">Remove</button>
            </div>
        `).join('');
    }

    addStudent() {
        const name = prompt('Enter student name:');
        if (name && name.trim()) {
            const students = this.loadData('students') || [];
            const student = {
                id: Date.now().toString(),
                name: name.trim(),
                points: 0,
                createdAt: new Date().toISOString()
            };
            students.push(student);
            this.saveData('students', students);
            this.renderStudentList();
            this.showNotification('Student added successfully!', 'success');
        }
    }

    removeStudent(studentId) {
        if (confirm('Are you sure you want to remove this student?')) {
            const students = this.loadData('students') || [];
            const updatedStudents = students.filter(s => s.id !== studentId);
            this.saveData('students', updatedStudents);
            this.renderStudentList();
            this.showNotification('Student removed successfully!', 'success');
        }
    }

    resetAllData() {
        if (confirm('Are you sure you want to reset ALL data? This cannot be undone!')) {
            localStorage.clear();
            this.tasks = [];
            this.achievements = [];
            this.stats = {
                totalPoints: 0,
                completedTasks: 0,
                streakDays: 0,
                totalEarned: 0
            };
            this.renderTasks();
            this.renderAchievements();
            this.updateStats();
            this.updateProgress();
            this.showNotification('All data has been reset!', 'success');
        }
    }

    exportData() {
        const data = {
            tasks: this.tasks,
            achievements: this.achievements,
            stats: this.stats,
            students: this.loadData('students') || [],
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `study-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }

    // Data persistence methods
    saveData(key, data) {
        try {
            const fullKey = this.currentUser ? `studyTracker_${key}_${this.currentUser.id}` : `studyTracker_${key}`;
            localStorage.setItem(fullKey, JSON.stringify(data));
            
            // Update user stats if saving tasks or stats
            if (this.currentUser && (key === 'tasks' || key === 'stats')) {
                this.updateUserStats();
            }
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }

    loadData(key) {
        try {
            const fullKey = this.currentUser ? `studyTracker_${key}_${this.currentUser.id}` : `studyTracker_${key}`;
            const data = localStorage.getItem(fullKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    updateUserStats() {
        if (!this.currentUser) return;
        
        this.currentUser.totalPoints = this.stats.totalPoints;
        this.currentUser.completedTasks = this.stats.completedTasks;
        this.currentUser.streakDays = this.stats.streakDays;
        
        // Update users array
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
            localStorage.setItem('studyTracker_users', JSON.stringify(this.users));
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.studyTracker = new StudyTracker();
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            to { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        }
    `;
    document.head.appendChild(style);
});
