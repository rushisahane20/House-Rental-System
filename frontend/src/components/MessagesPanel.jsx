import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchConversations,
  fetchConversationMessages,
  sendChatMessage,
} from '../services/messageService';
import { resolvePropertyImage } from '../services/tenantService';
import './MessagesPanel.css';

function MessagesPanel() {
  const { user, showNotification } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const draftPropertyId = searchParams.get('propertyId') || '';
  const draftReceiverId = searchParams.get('receiverId') || '';
  const draftPropertyTitle = searchParams.get('propertyTitle') || 'Property Inquiry';
  const draftOwnerName = searchParams.get('ownerName') || 'Property Owner';

  const [conversations, setConversations] = useState([]);
  const [activeKey, setActiveKey] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);

  const endRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const data = await fetchConversations();
      const list = data.conversations || [];
      setConversations(list);

      if (!activeKey && !draftPropertyId && list.length > 0) {
        setActiveKey(list[0].conversationKey);
      }
    } catch {
      // keep current state on transient poll failure
    } finally {
      setLoadingList(false);
    }
  }, [activeKey, draftPropertyId]);

  const loadMessages = useCallback(async (key) => {
    if (!key) return;
    try {
      const data = await fetchConversationMessages(key);
      setMessages(data.messages || []);
    } catch {
      // ignore transient poll error
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!activeKey) return undefined;
    loadMessages(activeKey);
    const interval = setInterval(() => {
      loadMessages(activeKey);
      loadConversations();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeKey, loadMessages, loadConversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConversation = conversations.find(
    (c) => c.conversationKey === activeKey
  );

  const isDraftMode = Boolean(draftPropertyId && !activeConversation);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;

    const propertyId = activeConversation?.property?._id || draftPropertyId;
    const receiverId = activeConversation?.otherUser?._id || draftReceiverId;

    if (!propertyId) {
      showNotification('error', 'Select a conversation first.');
      return;
    }

    setSending(true);
    try {
      const data = await sendChatMessage({
        propertyId,
        receiverId,
        text: text.trim(),
      });
      setText('');
      setActiveKey(data.conversationKey);
      if (draftPropertyId) {
        setSearchParams({});
      }
      await Promise.all([
        loadConversations(),
        loadMessages(data.conversationKey),
      ]);
    } catch (err) {
      showNotification('error', err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="messages-shell">
      {/* Left Conversations List */}
      <aside className="messages-list">
        <div className="messages-list__head">
          <h3>Conversations</h3>
          <span>{conversations.length}</span>
        </div>

        {loadingList ? (
          <div className="messages-empty">
            <Loader2 size={22} className="auth-spinner" aria-hidden="true" />
            <span>Loading chats...</span>
          </div>
        ) : conversations.length === 0 && !isDraftMode ? (
          <div className="messages-empty">
            <MessageSquare size={28} aria-hidden="true" />
            <p>No conversations yet.</p>
            <span>
              Open any owner-listed property and click &ldquo;Message Owner&rdquo; to
              start chatting.
            </span>
          </div>
        ) : (
          <div className="messages-list__items">
            {isDraftMode && (
              <div className="messages-conv messages-conv--active">
                <div className="messages-conv__body">
                  <strong>{draftOwnerName}</strong>
                  <span>{draftPropertyTitle}</span>
                  <p>New conversation...</p>
                </div>
              </div>
            )}

            {conversations.map((conv) => (
              <button
                key={conv.conversationKey}
                type="button"
                className={`messages-conv ${
                  conv.conversationKey === activeKey ? 'messages-conv--active' : ''
                }`}
                onClick={() => {
                  setActiveKey(conv.conversationKey);
                  if (draftPropertyId) setSearchParams({});
                }}
              >
                <img
                  src={resolvePropertyImage(conv.property)}
                  alt={conv.property?.title || 'Property'}
                  className="messages-conv__thumb"
                />
                <div className="messages-conv__body">
                  <div className="messages-conv__row">
                    <strong>{conv.otherUser?.name || 'User'}</strong>
                    {conv.unreadCount > 0 && (
                      <span className="messages-conv__badge">{conv.unreadCount}</span>
                    )}
                  </div>
                  <span>{conv.property?.title || 'Property'}</span>
                  <p>{conv.lastMessage}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* Right Chat Thread */}
      <section className="messages-thread">
        {activeConversation || isDraftMode ? (
          <>
            <header className="messages-thread__head">
              <div>
                <h3>
                  {activeConversation?.otherUser?.name || draftOwnerName}
                </h3>
                <span>
                  {activeConversation?.property?.title || draftPropertyTitle}
                </span>
              </div>
            </header>

            <div className="messages-thread__body">
              {messages.length === 0 ? (
                <div className="messages-empty">
                  <p>Send a message to start this conversation.</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine =
                    String(msg.sender?._id) === String(user?.id);
                  return (
                    <div
                      key={msg._id}
                      className={`chat-bubble ${
                        isMine ? 'chat-bubble--mine' : 'chat-bubble--theirs'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <time>
                        {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            <form className="messages-thread__form" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Type your message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={2000}
              />
              <button
                type="submit"
                className="btn btn--accent"
                disabled={sending || !text.trim()}
              >
                {sending ? (
                  <Loader2 size={17} className="auth-spinner" aria-hidden="true" />
                ) : (
                  <Send size={17} aria-hidden="true" />
                )}
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="messages-empty messages-empty--full">
            <MessageSquare size={36} aria-hidden="true" />
            <h4>Select a conversation</h4>
            <p>Choose a thread on the left to view and reply to messages.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default MessagesPanel;
