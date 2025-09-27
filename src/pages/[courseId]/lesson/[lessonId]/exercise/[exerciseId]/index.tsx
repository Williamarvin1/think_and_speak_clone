import styled from 'styled-components';
import ChatBox from '~/pageComponents/chat/ChatBox';

const ChatViewport = styled.div`
  width: 100%;
  height: 100%;
  padding: 40px;
`;

const Chat = () => {
  return (
    <ChatViewport>
      <ChatBox></ChatBox>
    </ChatViewport>
  );
};

export default Chat;
