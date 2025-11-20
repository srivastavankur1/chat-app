import React, { useEffect, useRef, useState } from 'react'
import { GrAttachment } from "react-icons/gr";
import useChatContext from '../context/ChatContext';
import { useNavigate } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import { baseUrl } from '../config/AxiosHelper';
import { getMessagess } from '../services/RoomService';
import { timeAgo } from '../config/TimeHelper';



const ChatPage = () => {

    const { roomId, currentUser, connected, setConnected, setRoomId, setCurrentUser, } = useChatContext();
    const navigate = useNavigate();
    useEffect(() => {
        if (!connected) {
            navigate("/");
        }
    }, [connected, roomId, currentUser])

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const inputRef = useRef(null);
    const chatBoxRef = useRef(null);
    const [stompClient, setStompClient] = useState("");

    //page init
    //messages ko load karna

    useEffect(() => {
        async function loadMessages() {
            try {
                const messages = await getMessagess(roomId);
                // console.log(messages);
                setMessages(messages);
            } catch (error) { }
        }
        if (connected) {
            loadMessages();
        }
    }, []);

    //scrol down
    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scroll({
                top: chatBoxRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages]);


    //stompclient ko init karna hoga
    //subscribe

    useEffect(() => {
        const connectWebSocket = () => {
            ///SockJS
            const sock = new SockJS(`${baseUrl}/chat`);
            const client = Stomp.over(sock);

            client.connect({}, () => {
                setStompClient(client);

                toast.success("connected");

                client.subscribe(`/topic/room/${roomId}`, (message) => {
                    console.log(message);

                    const newMessage = JSON.parse(message.body);

                    setMessages((prev) => [...prev, newMessage]);

                    //rest of the work after success receiving the message
                });
            });
        };

        if (connected) {
            connectWebSocket();
        }

        //stomp client
    }, [roomId]);


    //send message handle
    const sendMessage = async () => {
        if (stompClient && connected && input.trim()) {
            console.log(input);

            const message = {
                sender: currentUser,
                content: input,
                roomId: roomId,
            };

            stompClient.send(
                `/app/sendMessage/${roomId}`,
                {},
                JSON.stringify(message)
            );
            setMessages(prev => [...prev, message]);
            setInput("");
        }

    };

    //logout
        function handleLogout() {
            stompClient.disconnect();
            setConnected(false);
            setRoomId("");
            setCurrentUser("");
            navigate("/");
        }

    return (
        <div>

            {/* header portion */}
            <header className='dark:border-gray-700 py-5 fixed w-full h-20 dark:bg-gray-900 shadow flex justify-around items-center'>

                {/* room name  */}
                <div>
                    <h1 className='text-3xl font-semibold' >Room: <span>{roomId}</span></h1>

                </div>

                {/* username */}
                <div>
                    <h1 className='text-3xl font-semibold' >User: <span>{currentUser}</span></h1>

                </div>

                {/* leve room button */}
                <div>
                    <button onClick={handleLogout} className='dark:bg-red-500 dark:hover:bg-red-700 px-3 py-2 rounded-full' >Leave Room</button>

                </div>
            </header>


            <main ref={chatBoxRef} className='py-20 px-10 border h-screen overflow-auto w-2/3 dark: bg-slate-600 mx-auto' >
                {
                    messages.map((message, index) => (
                        <div key={index} className={`flex  ${message.sender == currentUser ? "justify-end" : "justify-start"}`}>
                            <div className={`my-2 ${message.sender == currentUser ? "bg-green-800" : "bg-gray-900"} p-2 max-w-xs  rounded`}>
                                <div className='flex flex-row gap-2'>
                                    <img className='h-10 w-10' src={'https://avatar.iran.liara.run/public/43'} alt="" />
                                    <div className='flex flex-col gap-1'>
                                        <p className='text-sm font-bold'>{message.sender}</p>
                                        <p>{message.content}</p>
                                        <p className='text-xs text-gray-200'>{timeAgo(message.timeStamp)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                }

            </main>


            {/* input message */}
            <div className='fixed bottom-0 w-full h-16'>
                <div className=' h-full gap-2 flex justify-between items-center w-2/3 mx-auto rounded dark:bg-gray-900'>
                    <input value={input} onChange={(e) => { setInput(e.target.value) }} onKeyDown={(e)=>{
                        if(e.key==="Enter"){
                            sendMessage();
                        }
                    }} type="text" placeholder='Type your message here..' className='dark:border-gray-700 dark:bg-gray-900 px-3 py-2 rounded w-full h-full' />
                    <div className='flex gap-2'>
                        <button className='px-3 py-2 dark:bg-purple-600 hover:dark:bg-purple-800 rounded-full '> <GrAttachment /> </button>

                        <button onClick={sendMessage} className='px-3 py-2 dark:bg-blue-500 hover:dark:bg-blue-800 rounded-full '>Send</button>
                    </div>
                </div>
            </div>


        </div>
    )
}

export default ChatPage
