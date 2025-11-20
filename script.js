const chatArea = document.getElementById('chat-area');
        const chatForm = document.getElementById('chat-form');
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-button');
        const welcomeMessage = document.getElementById('welcome-message');

        let isLoading = false;

        // --- Simulated LLM Knowledge Base (Hardcoded Responses) ---
        const knowledgeBase = {
            python: `Python is a high-level, interpreted, general-purpose programming language. It is popular for web development, data science, machine learning, and automation.

Its key feature is its clear, readable syntax, which is often cited as the reason for its fast adoption.

\`\`\`python
# Example: Hello World in Python
print("Hello, Python world!")

# Example: Simple function
def add_two_numbers(a, b):
    return a + b

result = add_two_numbers(5, 3)
# result is 8
\`\`\``,

            array: `An Array (or sometimes 'List' in Python) is a collection of items stored at contiguous memory locations. The idea is to store multiple items of the same type together.

They are one of the most fundamental data structures in computer science.

Key operations include:
1.  **Access:** Retrieving an element using its index (e.g., \`arr[2]\`).
2.  **Insertion:** Adding an element.
3.  **Deletion:** Removing an element.

\`\`\`javascript
// Example: JavaScript Array
let fruits = ["apple", "banana", "cherry"];
console.log(fruits[1]); // Output: banana
fruits.push("date"); // fruits is now ["apple", "banana", "cherry", "date"]
\`\`\``,
            
            recursion: `Recursion is a programming technique where a function calls itself. It's often used to solve problems that can be broken down into smaller, self-similar subproblems.

A recursive function **must** have two parts to avoid infinite loops:
1.  **Base Case:** A condition that stops the recursion.
2.  **Recursive Step:** The part where the function calls itself.

\`\`\`javascript
// Example: Factorial using Recursion
function factorial(n) {
    // 1. Base Case
    if (n === 0) {
        return 1;
    }
    // 2. Recursive Step
    return n * factorial(n - 1);
}
console.log(factorial(4)); // Output: 24 (4 * 3 * 2 * 1)
\`\`\``,
            
            default: `I'm a simple, local Code Helper and I can only answer questions about the following topics: **Python**, **Array**, or **Recursion**. Please try asking about one of those!`
        };

        /**
         * Generates a hardcoded response based on keywords in the query.
         * @param {string} query - The user's input query.
         * @returns {string} - The simulated model response text.
         */
        const generateResponse = (query) => {
            const lowerQuery = query.toLowerCase();

            if (lowerQuery.includes('python')) {
                return knowledgeBase.python;
            } else if (lowerQuery.includes('array') || lowerQuery.includes('list')) {
                return knowledgeBase.array;
            } else if (lowerQuery.includes('recursion')) {
                return knowledgeBase.recursion;
            } else {
                return knowledgeBase.default;
            }
        };

        // --- Utility Functions (Kept from original code) ---

        /**
         * Scrolls the chat area to the bottom.
         */
        const scrollToBottom = () => {
            chatArea.scrollTop = chatArea.scrollHeight;
        };

        /**
         * Renders text content, interpreting basic Markdown for code blocks.
         * Note: This function is slightly simplified from the original to handle only code blocks and paragraphs.
         * @param {string} text - The raw message text.
         * @returns {HTMLElement} - A div containing the formatted content.
         */
        const renderMarkdown = (text) => {
            const container = document.createElement('div');
            const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
            let lastIndex = 0;
            let match;

            while ((match = codeBlockRegex.exec(text)) !== null) {
                const preText = text.substring(lastIndex, match.index);
                if (preText.trim()) {
                    preText.split('\n\n').forEach(para => {
                        if (para.trim()) {
                            const p = document.createElement('p');
                            p.className = "mb-2 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap";
                            p.textContent = para.trim();
                            container.appendChild(p);
                        }
                    });
                }

                const language = match[1] || '';
                const code = match[2];

                const codeWrapper = document.createElement('div');
                codeWrapper.className = "my-3 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-md";

                const header = document.createElement('div');
                header.className = "flex justify-between items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 text-xs font-semibold text-gray-600 dark:text-gray-400";
                const langSpan = document.createElement('span');
                langSpan.textContent = language.toUpperCase() || 'Code';
                header.appendChild(langSpan);
                codeWrapper.appendChild(header);

                const pre = document.createElement('pre');
                pre.className = "p-4 text-xs bg-white dark:bg-gray-900 overflow-x-auto";
                const codeElement = document.createElement('code');
                codeElement.className = "text-gray-800 dark:text-gray-200";
                codeElement.textContent = code;
                pre.appendChild(codeElement);
                codeWrapper.appendChild(pre);

                container.appendChild(codeWrapper);
                lastIndex = codeBlockRegex.lastIndex;
            }

            const postText = text.substring(lastIndex);
            if (postText.trim()) {
                postText.split('\n\n').forEach(para => {
                    if (para.trim()) {
                        const p = document.createElement('p');
                        p.className = "mb-2 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap";
                        p.textContent = para.trim();
                        container.appendChild(p);
                    }
                });
            }

            return container;
        };

        /**
         * Adds a message to the chat interface.
         * @param {string} role - 'user' or 'model'.
         * @param {string} text - The message text.
         */
        const addMessageToUI = (role, text) => {
            if (welcomeMessage) welcomeMessage.style.display = 'none';

            const messageWrapper = document.createElement('div');
            messageWrapper.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;

            const messageBubble = document.createElement('div');
            messageBubble.className = `max-w-4xl p-3 md:p-4 rounded-xl shadow-lg transition-all duration-300 ${
                role === 'user'
                    ? 'bg-indigo-500 text-white rounded-br-none'
                    : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-200 dark:border-gray-700'
            }`;

            const roleHeader = document.createElement('div');
            roleHeader.className = "font-semibold mb-1 text-sm opacity-80";
            roleHeader.textContent = role === 'user' ? 'You' : 'Code Helper';
            messageBubble.appendChild(roleHeader);

            // Append the formatted content
            const content = renderMarkdown(text);
            Array.from(content.childNodes).forEach(node => messageBubble.appendChild(node));

            messageWrapper.appendChild(messageBubble);
            chatArea.appendChild(messageWrapper);
            scrollToBottom();
        };

        /**
         * Shows the typing indicator.
         */
        const showTypingIndicator = () => {
            const indicatorWrapper = document.createElement('div');
            indicatorWrapper.id = 'typing-indicator';
            indicatorWrapper.className = 'flex justify-start';

            const indicatorBubble = document.createElement('div');
            indicatorBubble.className = 'max-w-xl p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg';

            const indicatorSpan = document.createElement('span');
            indicatorSpan.className = 'text-sm text-gray-500 dark:text-gray-400';
            indicatorSpan.innerHTML = 'Code Helper is typing<span class="animate-pulse">...</span>';

            indicatorBubble.appendChild(indicatorSpan);
            indicatorWrapper.appendChild(indicatorBubble);
            chatArea.appendChild(indicatorWrapper);
            scrollToBottom();
        };

        /**
         * Removes the typing indicator.
         */
        const hideTypingIndicator = () => {
            const indicator = document.getElementById('typing-indicator');
            if (indicator) {
                indicator.remove();
            }
        };

        /**
         * Sets loading state on UI elements.
         * @param {boolean} loading - The new loading state.
         */
        const setLoadingState = (loading) => {
            isLoading = loading;
            chatInput.disabled = loading;
            sendButton.disabled = loading;
            sendButton.textContent = loading ? 'Thinking...' : 'Send';
            sendButton.classList.toggle('bg-indigo-400', loading);
            sendButton.classList.toggle('bg-indigo-600', !loading);
            sendButton.classList.toggle('opacity-70', loading);
            sendButton.classList.toggle('cursor-not-allowed', loading);
        };

        /**
         * Handles sending the user message and fetching the simulated response.
         */
        const sendMessage = (e) => {
            e.preventDefault();
            const trimmedInput = chatInput.value.trim();
            if (!trimmedInput || isLoading) return;

            setLoadingState(true);
            showTypingIndicator();

            addMessageToUI('user', trimmedInput);
            const userQuery = trimmedInput;
            chatInput.value = '';

            // Simulate network latency before providing the canned response
            setTimeout(() => {
                const responseText = generateResponse(userQuery);
                
                hideTypingIndicator();
                addMessageToUI('model', responseText);
                setLoadingState(false);
            }, 800); // 800ms delay to feel more like a real chatbot
        };

        // --- Initialization ---

        window.onload = () => {
            chatForm.addEventListener('submit', sendMessage);
        };