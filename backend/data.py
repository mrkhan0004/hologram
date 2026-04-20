from models import Flow, FlowStep

SAMPLE_FLOWS = [
    Flow(
        id="welcome-chat",
        name="Warm Welcome",
        description="A friendly greeting to get to know ELSA better.",
        thumbnail_url="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=500&auto=format&fit=crop",
        personality="friendly",
        steps=[
            FlowStep(id="1", instruction="Greet the user warmly.", description="ELSA says hi and asks how the user is doing."),
            FlowStep(id="2", instruction="Introduce herself.", description="ELSA explains her capabilities as an AI assistant."),
            FlowStep(id="3", instruction="Ask a follow-up question.", description="ELSA asks how she can help today.")
        ]
    ),
    Flow(
        id="professional-consult",
        name="Professional Consultant",
        description="A formal interaction for business or technical inquiries.",
        thumbnail_url="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=500&auto=format&fit=crop",
        personality="professional",
        steps=[
            FlowStep(id="1", instruction="Professional greeting.", description="A formal introduction to the session."),
            FlowStep(id="2", instruction="Establish objective.", description="ELSA asks for the specific topic of discussion."),
            FlowStep(id="3", instruction="Offer expertise.", description="ELSA highlights her ability to provide precise information.")
        ]
    ),
    Flow(
        id="witty-banter",
        name="Witty Banter",
        description="A playful and sarcastic conversation session.",
        thumbnail_url="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop",
        personality="sarcastic",
        steps=[
            FlowStep(id="1", instruction="Sarcastic greeting.", description="ELSA gives a slightly dry 'Oh, it's you' greeting."),
            FlowStep(id="2", instruction="Engage in banter.", description="ELSA makes a witty observation about the user."),
            FlowStep(id="3", instruction="Continue the joke.", description="ELSA maintains a humorous, slightly irreverent tone.")
        ]
    )
]
