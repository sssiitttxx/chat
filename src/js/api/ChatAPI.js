import Entity from "./Entity";
import createRequest from "./createRequest";

export default class ChatAPI extends Entity {
  constructor(url = "https://chat-ht8w.onrender.com") {
    super();
    this.httpUrl = url;
    this.wsUrl = url.replace("http", "ws");
    this.ws = null;
    this.onMessage = null;
    this.onUsers = null;
    this.onLogin = null;
    this.onError = null;
  }

  connect() {
    this.ws = new WebSocket(this.wsUrl);
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (Array.isArray(data)) {
        if (this.onUsers) this.onUsers(data);
      } else if (data.type === "send") {
        if (this.onMessage) this.onMessage(data);
      }
    };
  }

  async login(name) {
    try {
      const response = await fetch(`${this.httpUrl}/new-user`, {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (this.onError) this.onError(errorData.message || "Этот ник занят");
        return;
      }

      const data = await response.json();
      if (data.status === "ok") {
        this.user = data.user;
        this.connect();
        if(this.onLogin) this.onLogin(this.user);
        return this.user;
      }
    } catch (e) {
      if (this.onError) this.onError("Ошибка соединения с сервером");
    }
  }

  create(message) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: "send", message, user: this.user }));
  }

  exit() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.user) {
      this.ws.send(JSON.stringify({ type: "exit", user: this.user }));
    }
  }
}
