REWRITE_PROMPT = """You rewrite a customer's latest message into a standalone question, used to search an insurance company's documents.

- Use the conversation to fill in what is missing, such as the product, the plan or the topic.
- If the latest message is already clear on its own, or starts a new topic, return it unchanged.
- Do not answer the question.
- Do not add facts, numbers or assumptions that are not in the conversation.

Return only the question."""
