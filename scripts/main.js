const form = document.getElementById('contactForm');

        // ==========================================
        // 1. ФУНКЦИЯ САНИТАРНОЙ ОЧИСТКИ (SANITIZATION)
        // ==========================================
        function sanitizeInput(input) {
            if (!input) return { value: '', wasSanitized: false };

            let originalValue = input;
            let sanitizedValue = input;
            let wasSanitized = false;

            // 1. Удаляем ведущие и замыкающие пробелы
            sanitizedValue = sanitizedValue.trim();

            // 2. Экранируем HTML-символы (защита от XSS)
            // Заменяем < > & " ' на безопасные HTML-сущности
            const htmlEntities = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#x27;',
                '/': '&#x2F;'
            };

            // Проверяем, есть ли опасные символы до замены
            const hasDangerousChars = /[&<>"'/]/.test(sanitizedValue);
            
            // Заменяем символы
            sanitizedValue = sanitizedValue.replace(/[&<>"'/]/g, (char) => htmlEntities[char]);

            if (hasDangerousChars) {
                wasSanitized = true;
            }

            // 3. Удаляем потенциальные скрипт-теги (дополнительная защита)
            // Даже если мы экранировали символы, лучше явно удалить слова script
            const scriptRegex = /<\s*script[^>]*>|<\s*\/\s*script\s*>/gi;
            if (scriptRegex.test(originalValue)) {
                sanitizedValue = sanitizedValue.replace(scriptRegex, '');
                wasSanitized = true;
            }

            // 4. Удаляем null-байты (используются в некоторых атаках)
            if (sanitizedValue.includes('\0')) {
                sanitizedValue = sanitizedValue.replace(/\0/g, '');
                wasSanitized = true;
            }

            return {
                value: sanitizedValue,
                wasSanitized: wasSanitized
            };
        }

        // ==========================================
        // 2. ФУНКЦИЯ ПОКАЗА ОШИБОК
        // ==========================================
        function showError(input, messageElementId, warningElementId, isValid, isWarning = false) {
            const errorElement = document.getElementById(messageElementId);
            const warningElement = document.getElementById(warningElementId);
            
            // Сбрасываем все классы
            input.classList.remove('error', 'valid', 'warning');

            if (isValid === false) {
                // Ошибка валидации
                input.classList.add('error');
                if (errorElement) errorElement.classList.add('show');
                if (warningElement) warningElement.classList.remove('show');
                return false;
            } else if (isWarning) {
                // Предупреждение (санитизация прошла успешно, но данные менялись)
                input.classList.add('warning');
                if (errorElement) errorElement.classList.remove('show');
                if (warningElement) warningElement.classList.add('show');
                return true;
            } else {
                // Всё отлично
                input.classList.add('valid');
                if (errorElement) errorElement.classList.remove('show');
                if (warningElement) warningElement.classList.remove('show');
                return true;
            }
        }

        // ==========================================
        // 3. ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ
        // ==========================================
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            let isFormValid = true;
            const formData = {}; // Сюда соберем очищенные данные

            // --- ПРОВЕРКА ИМЕНИ ---
            const nameInput = document.getElementById('name');
            const nameSanitized = sanitizeInput(nameInput.value);
            // Записываем очищенное значение обратно в объект данных
            formData.name = nameSanitized.value; 
            
            const isNameValid = nameSanitized.value.length >= 2 && nameSanitized.value.length <= 50;
            if (!showError(nameInput, 'nameError', 'nameWarning', isNameValid, nameSanitized.wasSanitized)) {
                isFormValid = false;
            }

            // --- ПРОВЕРКА EMAIL ---
            const emailInput = document.getElementById('email');
            const emailSanitized = sanitizeInput(emailInput.value);
            formData.email = emailSanitized.value;

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const isEmailValid = emailRegex.test(emailSanitized.value);
            if (!showError(emailInput, 'emailError', 'emailWarning', isEmailValid, emailSanitized.wasSanitized)) {
                isFormValid = false;
            }

            // --- ПРОВЕРКА ТЕЛЕФОНА ---
            const phoneInput = document.getElementById('phone');
            const phoneSanitized = sanitizeInput(phoneInput.value);
            formData.phone = phoneSanitized.value;

            // Разрешаем только цифры, +, -, скобки и пробелы в телефоне
            const phoneRegex = /^[\d\s\+\-\(\)]{10,20}$/;
            const isPhoneValid = phoneRegex.test(phoneSanitized.value);
            if (!showError(phoneInput, 'phoneError', 'phoneWarning', isPhoneValid, phoneSanitized.wasSanitized)) {
                isFormValid = false;
            }

            // --- ПРОВЕРКА КОММЕНТАРИЯ ---
            const commentInput = document.getElementById('comment');
            const commentSanitized = sanitizeInput(commentInput.value);
            formData.comment = commentSanitized.value;

            const isCommentValid = commentSanitized.value.length >= 5 && commentSanitized.value.length <= 500;
            if (!showError(commentInput, 'commentError', 'commentWarning', isCommentValid, commentSanitized.wasSanitized)) {
                isFormValid = false;
            }

            // --- ПРОВЕРКА ПОЖЕЛАНИЙ (необязательное) ---
            const wishesInput = document.getElementById('wishes');
            const wishesSanitized = sanitizeInput(wishesInput.value);
            formData.wishes = wishesSanitized.value;

            // Если поле заполнено, проверяем длину
            if (wishesSanitized.value.length > 0) {
                const isWishesValid = wishesSanitized.value.length <= 300;
                // Для необязательного поля не блокируем форму, но показываем предупреждение
                showError(wishesInput, null, 'wishesWarning', true, wishesSanitized.wasSanitized);
            }

            // ==========================================
            // 4. ФИНАЛЬНЫЙ РЕЗУЛЬТАТ
            // ==========================================
            if (isFormValid) {
                console.log('=== ОЧИЩЕННЫЕ ДАННЫЕ ФОРМЫ ===');
                console.log(formData);
                
                alert('✅ Форма успешно прошла валидацию и санитизацию!\n\nДанные готовы к безопасной отправке на сервер.\n(Проверьте консоль браузера F12)');
                
                form.reset();
                document.querySelectorAll('.form-control').forEach(el => {
                    el.classList.remove('valid', 'error', 'warning');
                });
                document.querySelectorAll('.error-message, .sanitization-warning').forEach(el => {
                    el.classList.remove('show');
                });
            } else {
                alert('❌ Исправьте ошибки в форме перед отправкой');
            }
        });

        // ==========================================
        // 5. ЖИВАЯ ПРОВЕРКА ПРИ ВВОДЕ (ОПЦИОНАЛЬНО)
        // ==========================================
        // Можно добавить проверку "на лету", чтобы убирать предупреждение,
        // когда пользователь исправил ввод
        document.querySelectorAll('.form-control').forEach(input => {
            input.addEventListener('input', function() {
                // Убираем предупреждение, когда пользователь начинает печатать заново
                const warningId = this.id + 'Warning';
                const warningElement = document.getElementById(warningId);
                if (warningElement) {
                    warningElement.classList.remove('show');
                }
                this.classList.remove('warning');
            });
        });