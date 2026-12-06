import ChatAPI from "./api/ChatAPI";

export default class Chat {
  constructor(container) {
    this.container = container;
    this.api = new ChatAPI();
    this.myId = null;

    this.modal = document.getElementById("modal");
    this.btnLogin = document.getElementById("btn-login");
    this.nicknameInput = document.getElementById("nickname");
    this.errorHint = document.getElementById("login-error");
    this.chatContainer = document.getElementById("chat-container");
    this.messagesContainer = document.getElementById("messages");
    this.userListContainer = document.getElementById("user-list");
    this.messageForm = document.getElementById("message-form");
    this.messageInput = document.getElementById("message-input");
  }

  init() {
    this.registerEvents();
    this.subscribeOnEvents();
  }

  bindToDOM() {}

  registerEvents() {
    this.btnLogin.addEventListener("click", () => this.onEnterChatHandler());

    this.messageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    window.addEventListener("beforeunload", () => {
      this.api.exit();
    });
  }

  subscribeOnEvents() {
    this.api.onLogin = (user) => {
      this.myId = user.id;
      this.modal.classList.remove("active");
      this.chatContainer.style.display = "flex";
    }
    this.api.onError = (msg) => {
        this.errorHint.textContent = msg;
        this.errorHint.classList.remove("hidden");
      };

    this.api.onUsers = (users) => {
        this.renderUsers(users);
      };

    this.api.onMessage = (data) => {
        this.renderMessage(data);
      };
    };

  onEnterChatHandler() {
    console.log("Кнопка нажата! Введенный ник:", this.nicknameInput.value);
    const name = this.nicknameInput.value.trim();
    if (name) {
      this.api.login(name);
    }
  }

  sendMessage() {
    const text = this.messageInput.value.trim();
    if (text) {
      this.api.create(text);
      this.messageInput.value = "";
    }
  }
  //Отрисовка сообщения
  renderMessage(data) {
    const isMe = data.user.id === this.myId;
    const container = document.createElement("div");
    container.className = `message__container ${
      isMe ? "message__container-yourself" : "message__container-interlocutor"
    }`;
    container.innerHTML = `
    <div class='message__header'>${isMe ? "You" : data.user.name}</div>
    <div class='message__text'>${data.message}</div>`;
    this.messagesContainer.appendChild(container);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
  //Отрисовка списка пользователей
  renderUsers(users) {
    this.userListContainer.innerHTML = users
      .map((user) => {
        const isMe = user.id === this.myId;
        return `<div class='chat__user'>${isMe ? "You" : user.name}</div>`;
      })
      .join("");
  }
}
