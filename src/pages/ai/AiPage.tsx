import { useState } from 'react';
import { ai_analyze_cargo, ai_message, Message } from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, Input, PageFrame } from '../../ui';

const AiPage = () => {
  const token = useAuthStore((state) => state.token);
  const [text, setText] = useState('Как лучше описать груз 8 тонн из Якутска в Нерюнгри?');
  const [messages, setMessages] = useState<Message[]>([]);
  const [analysis, setAnalysis] = useState('');

  const ask = async () => {
    if (!text.trim()) {
      return;
    }

    const me: Message = {
      id: `local-${Date.now()}`,
      cargo: '',
      recipient: '',
      author: 'me',
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((items) => [...items, me]);
    const response = await ai_message({ token: token ?? undefined, text });
    setMessages((items) => [
      ...items,
      {
        id: `ai-${Date.now()}`,
        cargo: '',
        recipient: '',
        author: 'ai',
        text: response.answer,
        createdAt: new Date().toISOString(),
      },
    ]);
    setText('');
  };

  const analyze = async () => {
    const result = await ai_analyze_cargo({
      action: 'quick_form_check',
      cargo: {
        title: 'Пиломатериалы',
        routeFrom: 'Якутск',
        routeTo: 'Нерюнгри',
        weightKg: 8200,
        price: 148000,
      },
    });
    setAnalysis(`${result.summary} Риск: ${result.risk}`);
  };

  return (
    <PageFrame title="AI-помощник" subtitle="Простой чат и анализ груза по кнопке">
      <div className="grv-grid two">
        <Card>
          <h2 className="grv-card-title">Чат с ИИ</h2>
          <div className="grv-grid" style={{ marginBottom: 16 }}>
            {messages.map((message) => (
              <div
                key={message.id}
                className="grv-card compact"
                style={{
                  marginLeft: message.author === 'me' ? 'auto' : 0,
                  maxWidth: '88%',
                  background: message.author === 'me' ? '#e8f1ff' : '#fff',
                }}
              >
                {message.text}
              </div>
            ))}
          </div>
          <Input label="Запрос" textarea value={text} onChange={(event) => setText(event.target.value)} />
          <div className="grv-actions" style={{ marginTop: 12 }}>
            <Button onClick={ask}>Отправить</Button>
          </div>
        </Card>
        <Card>
          <h2 className="grv-card-title">Анализ груза</h2>
          <p className="grv-muted">Mock-анализ проверяет полноту данных, цену и риски перед публикацией.</p>
          <Button onClick={analyze}>Анализировать пример</Button>
          {analysis && <p className="grv-empty" style={{ marginTop: 16 }}>{analysis}</p>}
        </Card>
      </div>
    </PageFrame>
  );
};

export default AiPage;
