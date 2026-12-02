import React from "react";
import ReactMarkdown from "react-markdown";
import { Flex, Box, Text, IconButton, Spinner, Strong } from "@radix-ui/themes";
import { PaperPlaneIcon, FaceIcon } from "@radix-ui/react-icons";
import groqApiKey from "./groqkey";

export default class App extends React.Component {
    state = {
        isLoading: false,
        conversation: {
            model: "llama-3.1-8b-instant",
            messages: [],
        },
        question: "",
    };

    addMessage = (conversation, message) => {
        return { ...conversation, messages: [...conversation.messages, message] };
    };

    sendQuestion = () => {
        const question = this.state.question.trim();

        if (!question || this.state.isLoading) {
            return;
        }

        const requestBodyObj = this.addMessage(this.state.conversation, { role: "user", content: question });
        const requestBodyJson = JSON.stringify(requestBodyObj);

        this.setState({ conversation: requestBodyObj, question: "", isLoading: true });

        fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + groqApiKey,
            },
            body: requestBodyJson,
        })
            .then((res) => res.json())
            .then((res) => {
                const content = res.choices?.[0]?.message?.content
                    ?? `**Error:** ${res.error?.message ?? "No answer received."}`;

                this.setState((state) => ({
                    conversation: this.addMessage(state.conversation, { role: "assistant", content }),
                }));
            })
            .catch(console.warn)
            .finally(() => this.setState({ isLoading: false }));
    };

    handleEnter = (e) => {
        if (e.key === "Enter") {
            this.sendQuestion();
        }
    };

    renderMessage = (msg, index) => {
        const cleaned = msg.content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

        return (
            <Box key={index} mb="3">
                <Flex align="center" gap="1">
                    <FaceIcon />
                    <Strong>{msg.role}</Strong>
                </Flex>
                <ReactMarkdown>{cleaned}</ReactMarkdown>
            </Box>
        );
    };

    render() {
        const { messages } = this.state.conversation;

        return (
            <Flex direction="column" height="100vh" p="3" gap="3">
                <Box>
                    <Text size="4" weight="bold">
                        <Strong>AI Chat</Strong>
                    </Text>
                </Box>

                <div
                    style={{
                        flex: 1,
                        overflowY: "auto",
                        height: "600px",
                        border: "1px solid #ccc",
                        borderRadius: 8,
                        backgroundColor: "#fafafa",
                    }}
                >
                    <Box p="2">
                        {messages.length === 0
                            ? <Text color="gray">No messages yet…</Text>
                            : messages.map(this.renderMessage)}
                    </Box>
                </div>

                {this.state.isLoading ? (
                    <Flex justify="center" align="center" height="40px">
                        <Spinner size="3" />
                    </Flex>
                ) : (
                    <Flex gap="2" onKeyDown={this.handleEnter}>
                        <input
                            type="text"
                            id="inputQuestion"
                            name="inputQuestion"
                            placeholder="Ask…"
                            value={this.state.question}
                            style={{ flex: 1, minHeight: "40px" }}
                            onChange={(e) => this.setState({ question: e.target.value })}
                            autoFocus
                        />
                        <IconButton size="3" onClick={this.sendQuestion} id="btnSend" name="btnSend" aria-label="btnSend">
                            <PaperPlaneIcon />
                        </IconButton>
                    </Flex>
                )}
            </Flex>
        );
    }
}
