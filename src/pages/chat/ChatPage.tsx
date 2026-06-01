import { useEffect, useState } from 'react';
import { Chat, get_chats, get_messages, Message, send_message } from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, EmptyState, ErrorBlock, Input, Loader, PageFrame } from '../../ui';

const ChatPage = () => {
  const token = useAuthStore((state) => state.token);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadChats = async () => {
      try {
        setLoading(true);
        const nextChats = await get_chats({ token: token ?? undefined });
        setChats(nextChats);
        setActiveChat(nextChats[0] ?? null);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить чаты');
      } finally {
        setLoading(false);
      }
    };

    void loadChats();
  }, [token]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!activeChat) {
        setMessages([]);
        return;
      }

      const nextMessages = await get_messages({
        token: token ?? undefined,
        cargo: activeChat.cargo,
        recipient: activeChat.recipient,
      });
      setMessages(nextMessages);
    };

    void loadMessages();
  }, [activeChat, token]);

  const send = async () => {
    if (!activeChat || !text.trim()) {
      return;
    }

    const message = await send_message({
      token: token ?? undefined,
      cargo: activeChat.cargo,
      recipient: activeChat.recipient,
      text: text.trim(),
    });
    setMessages((items) => [...items, message]);
    setText('');
  };

  return (
    <PageFrame title="Чат" subtitle="Список диалогов, история сообщений и локальное обновление после отправки">
      {loading && <Loader />}
      {error && <ErrorBlock error={error} />}
      {!loading && !chats.length && <EmptyState title="Чатов пока нет" />}
      {!loading && chats.length > 0 && (
        <div className="grv-grid two">
          <Card>
            <h2 className="grv-card-title">Диалоги</h2>
            <div className="grv-grid">
              {chats.map((chat) => (
                <button
                  className={`grv-card compact${activeChat?.id === chat.id ? ' selected' : ''}`}
                  key={chat.id}
                  onClick={() => setActiveChat(chat)}
                  type="button"
                  style={{ textAlign: 'left', cursor: 'pointer' }}
                >
                  <b>{chat.title}</b>
                  <p className="grv-muted">{chat.lastMessage}</p>
                  {!!chat.unread && <span className="grv-badge primary">{chat.unread} новых</span>}
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="grv-card-title">{activeChat?.title}</h2>
            <div className="grv-grid" style={{ marginBottom: 16 }}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className="grv-card compact"
                  style={{
                    marginLeft: message.author === 'me' ? 'auto' : 0,
                    maxWidth: '82%',
                    background: message.author === 'me' ? '#e8f1ff' : '#fff',
                  }}
                >
                  <p style={{ margin: 0 }}>{message.text}</p>
                  <small className="grv-muted">{new Date(message.createdAt).toLocaleString('ru-RU')}</small>
                </div>
              ))}
            </div>
            <div className="grv-actions">
              <div style={{ flex: 1 }}>
                <Input label="Сообщение" value={text} onChange={(event) => setText(event.target.value)} />
              </div>
              <Button onClick={send}>Отправить</Button>
            </div>
          </Card>
        </div>
      )}
    </PageFrame>
  );
};

export default ChatPage;
