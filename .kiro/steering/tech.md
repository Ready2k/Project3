# Technology Stack & Build System

## Core Technologies

**Backend Framework**
- **FastAPI**: Async REST API with automatic OpenAPI documentation
- **Pydantic v2**: Data validation and settings management with strict typing
- **Python 3.10+**: Required minimum version for modern async features

**Frontend & UI**
- **Streamlit**: Interactive web interface with real-time updates
- **Streamlit-Mermaid**: Diagram rendering and visualization
- **HTML/CSS**: Custom components and styling

**AI & ML Stack**
- **OpenAI API**: GPT-4o and other OpenAI models
- **Anthropic Claude**: Claude API integration
- **AWS Bedrock**: Enterprise AI model access
- **FAISS**: Vector similarity search for pattern matching
- **Sentence Transformers**: Text embeddings generation

**Data & Storage**
- **SQLAlchemy 2.0**: Database ORM with async support
- **Redis**: Caching and session storage
- **DiskCache**: Local file-based caching
- **JSON**: Pattern library and configuration storage

**Infrastructure & Deployment**
- **Docker**: Multi-stage containerization
- **Docker Compose**: Local and production orchestration
- **Uvicorn**: ASGI server for FastAPI
- **Nginx**: Reverse proxy (production)

## Build System

**Make Commands** (Primary build interface)
```bash
# Development
make install          # Install Python dependencies
make dev             # Start both API and UI (recommended)
make api             # Start FastAPI backend only
make ui              # Start Streamlit UI only

# Testing
make test            # Run all tests with coverage (90% minimum)
make e2e             # Run integration tests
make coverage        # Generate HTML coverage report

# Code Quality
make fmt             # Format with black and ruff
make lint            # Lint with ruff and mypy
make clean           # Clean cache and temp files

# Docker
make docker-build    # Build Docker images
make docker-up       # Start production environment
make docker-dev      # Start development with live reload
```

**Testing Framework**
- **pytest**: Test runner with async support
- **pytest-asyncio**: Async test support
- **pytest-mock**: Mocking utilities
- **hypothesis**: Property-based testing
- **Coverage**: 90% minimum coverage requirement

**Code Quality Tools**
- **Black**: Code formatting (non-negotiable style)
- **Ruff**: Fast Python linter (replaces flake8, isort)
- **MyPy**: Static type checking with strict mode
- **Pre-commit hooks**: Automated quality checks

## Development Patterns

**Service Architecture**
- Dependency injection via service registry
- Interface-based service design with protocols
- Singleton and factory registration patterns
- Automatic dependency resolution and health checking

**Configuration Management**
- YAML-based configuration with environment overrides
- Pydantic Settings for type-safe configuration
- Environment-specific configs (dev, staging, prod)

**Error Handling**
- Custom exception hierarchy
- Comprehensive logging with structured data
- Security-aware error messages (no sensitive data exposure)

**API Design**
- RESTful endpoints with OpenAPI documentation
- Async/await throughout the stack
- Request/response validation with Pydantic models
- Comprehensive error responses with proper HTTP status codes