"""Service for generating Mermaid diagrams using LLMs."""

import re
import logging
from typing import Dict, List, Any, Optional, Tuple
from app.utils.logger import app_logger

class DiagramService:
    """Service for generating and validating Mermaid diagrams."""

    @staticmethod
    async def make_llm_request(prompt: str, provider_config: Any, session_id: str = "mermaid-generation") -> str:
        """Make a request to the LLM for diagram generation."""
        from app.api import create_llm_provider, ProviderConfig
        
        try:
            # Ensure provider_config is a dictionary or handle if it's already a ProviderConfig
            if isinstance(provider_config, ProviderConfig):
                config = provider_config
            else:
                # Create provider config object from dict
                config = ProviderConfig(
                    provider=provider_config.get('provider', 'openai'),
                    model=provider_config.get('model', 'gpt-4o'),
                    api_key=provider_config.get('api_key', ''),
                    endpoint_url=provider_config.get('endpoint_url'),
                    region=provider_config.get('region'),
                    aws_access_key_id=provider_config.get('aws_access_key_id'),
                    aws_secret_access_key=provider_config.get('aws_secret_access_key'),
                    aws_session_token=provider_config.get('aws_session_token'),
                    bedrock_api_key=provider_config.get('bedrock_api_key')
                )
            
            # Create audited LLM provider
            llm_provider = create_llm_provider(config, session_id)
            
            # Make the request
            response = await llm_provider.generate(prompt, purpose="diagram_generation")
            
            if not response:
                raise Exception("Empty response from LLM")
            
            # Clean the response
            content = response.strip()
            if content.startswith('```mermaid'):
                content = content.replace('```mermaid', '').replace('```', '').strip()
            elif content.startswith('```'):
                content = content.replace('```', '').strip()
            
            return content
            
        except Exception as e:
            app_logger.error(f"LLM request for diagram failed: {str(e)}")
            raise Exception(f"LLM request failed: {str(e)}")

    @staticmethod
    def _sanitize(label: str) -> str:
        """Sanitize labels for Mermaid diagrams."""
        if not label:
            return "unknown"

        # Remove emojis and special Unicode characters
        label = re.sub(r"[^\w\s\-_.:()[\]{}]", "", label)

        # Keep only safe characters for Mermaid
        allowed = set(
            "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -_.:()"
        )
        sanitized = "".join(ch if ch in allowed else "_" for ch in label)

        # Clean up multiple underscores and spaces
        sanitized = re.sub(r"[_\s]+", "_", sanitized).strip("_")

        return sanitized or "unknown"

    @staticmethod
    def _validate_mermaid_syntax(mermaid_code: str) -> Tuple[bool, str]:
        """Validate basic Mermaid syntax and return (is_valid, error_message)."""
        if not mermaid_code.strip():
            return False, "Empty diagram code"

        # Check for severely malformed code (all on one line with no spaces around arrows)
        if "\n" not in mermaid_code and len(mermaid_code) > 200:
            return (
                False,
                "Diagram code appears to be malformed (all on one line).",
            )

        lines = [line.strip() for line in mermaid_code.split("\n") if line.strip()]

        # Check for valid diagram type
        first_line = lines[0].lower()
        valid_starts = [
            "flowchart",
            "graph",
            "sequencediagram",
            "classdiagram",
            "statediagram",
            "c4context",
            "c4container",
            "c4component",
            "c4dynamic",
        ]
        if not any(first_line.startswith(start) for start in valid_starts):
            return (
                False,
                f"Invalid diagram type. Must start with one of: {', '.join(valid_starts)}",
            )

        # Check for common syntax issues
        for i, line in enumerate(lines):
            # Check for unmatched brackets/parentheses
            if line.count("[") != line.count("]"):
                return False, f"Unmatched square brackets on line {i+1}"
            if line.count("(") != line.count(")"):
                return False, f"Unmatched parentheses on line {i+1}"

        return True, ""

    @staticmethod
    def _extract_mermaid_code(response: str) -> str:
        """Extract only the Mermaid code from LLM responses."""
        if not response:
            return ""

        # Try to find code within markdown blocks
        markdown_pattern = r"```(?:mermaid)?\s*\n?(.*?)\n?```"
        markdown_match = re.search(markdown_pattern, response, re.DOTALL | re.IGNORECASE)
        if markdown_match:
            return markdown_match.group(1).strip()

        # Fallback to simple extraction
        content = response.strip()
        if content.startswith("flowchart") or content.startswith("sequenceDiagram") or content.startswith("C4"):
            return content
            
        return content

    @staticmethod
    def _clean_mermaid_code(mermaid_code: str) -> str:
        """Clean and format Mermaid code to ensure proper syntax."""
        if not mermaid_code:
            return "flowchart TB\n    error[No diagram generated]"

        # Extract only the Mermaid code
        code = DiagramService._extract_mermaid_code(mermaid_code)

        # Clean problematic Unicode characters
        unicode_replacements = {
            "👤": "User", "🤖": "Agent", "🎯": "Target", "🔬": "Specialist",
            "📋": "Task", "💬": "Comm", "🔄": "Loop", "⚡": "Action",
            "🧠": "Brain", "📊": "Monitor", "🔍": "Process",
        }

        for emoji, replacement in unicode_replacements.items():
            code = code.replace(emoji, replacement)

        # Remove non-ASCII characters
        code = re.sub(r"[^\x00-\x7F]+", "", code)

        # Validate
        is_valid, error_msg = DiagramService._validate_mermaid_syntax(code)
        if not is_valid:
            return f"flowchart TB\n    error[Diagram Syntax Error]\n    details[{error_msg}]\n    error --> details"

        return code

    async def build_diagram(self, diagram_type: str, requirement: str, recommendations: List[Dict], 
                          provider_config: Dict, session_id: str) -> str:
        """Generic entry point for building different diagram types."""
        # Map diagram types to builder methods
        builders = {
            'context': self.build_context_diagram,
            'container': self.build_container_diagram,
            'sequence': self.build_sequence_diagram,
            'tech_stack': self.build_tech_stack_wiring_diagram,
        }
        
        builder = builders.get(diagram_type.lower())
        if not builder:
            raise ValueError(f"Unsupported diagram type: {diagram_type}")
            
        return await builder(requirement, recommendations, provider_config, session_id)

    async def build_context_diagram(self, requirement: str, recommendations: List[Dict], 
                                  provider_config: Dict, session_id: str) -> str:
        """Build a C4 Context diagram."""
        prompt = f"Generate a Mermaid flowchart LR context diagram for: {requirement}. Use circles for people and rectangles for systems."
        # Prompt construction
        response = await self.make_llm_request(prompt, provider_config, session_id)
        return self._clean_mermaid_code(response)

    async def build_container_diagram(self, requirement: str, recommendations: List[Dict], 
                                    provider_config: Dict, session_id: str) -> str:
        """Build a C4 Container diagram."""
        prompt = f"Generate a Mermaid flowchart TB container diagram for: {requirement}. Show internal components with subgraphs."
        response = await self.make_llm_request(prompt, provider_config, session_id)
        return self._clean_mermaid_code(response)

    async def build_sequence_diagram(self, requirement: str, recommendations: List[Dict], 
                                   provider_config: Dict, session_id: str) -> str:
        """Build a Sequence diagram."""
        prompt = f"Generate a Mermaid sequenceDiagram for: {requirement}. Show the interaction between actors and system components."
        response = await self.make_llm_request(prompt, provider_config, session_id)
        return self._clean_mermaid_code(response)

    async def build_tech_stack_wiring_diagram(self, requirement: str, recommendations: List[Dict], 
                                            provider_config: Dict, session_id: str) -> str:
        """Build a Tech Stack Wiring diagram."""
        tech_stack = ", ".join(recommendations[0].get('tech_stack', [])) if recommendations else "General Tech Stack"
        prompt = f"Generate a Mermaid flowchart TB wiring diagram using this tech stack: {tech_stack} for: {requirement}."
        response = await self.make_llm_request(prompt, provider_config, session_id)
        return self._clean_mermaid_code(response)

diagram_service = DiagramService()
