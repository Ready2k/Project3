# Project Structure & Organization

## Root Directory Layout

```
Project3/
├── app/                    # Main application code
├── config/                 # Environment-specific configurations
├── data/                   # Static data (patterns, technologies)
├── docs/                   # Documentation and guides
├── exports/                # Generated exports and reports
├── cache/                  # Runtime cache storage
├── tests/                  # Additional test files (app/tests/ is primary)
├── scripts/                # Utility and maintenance scripts
├── requirements.txt        # Python dependencies
├── Makefile               # Build system commands
├── docker-compose.yml     # Container orchestration
└── streamlit_app.py       # Main Streamlit entry point
```

## Application Structure (`app/`)

**Core Architecture**
```
app/
├── core/                  # Service registry and dependency injection
│   ├── service.py         # Base service interfaces
│   ├── registry.py        # Service registry implementation
│   ├── dependencies.py    # Dependency validation
│   └── services/          # Core service implementations
├── api.py                 # FastAPI application entry point
├── main.py               # Streamlit application entry point
└── config.py             # Configuration management
```

**Business Logic Modules**
```
app/
├── llm/                   # LLM provider abstractions
│   ├── base.py           # Base LLM interface
│   ├── factory.py        # Provider factory
│   └── *_provider.py     # Specific provider implementations
├── pattern/               # Pattern matching and loading
├── embeddings/            # Vector embeddings and search
├── services/              # Business logic services
├── exporters/             # Export format handlers
├── security/              # Security and validation
└── qa/                   # Question/answer logic
```

**Infrastructure & Support**
```
app/
├── ui/                    # Streamlit UI components
├── utils/                 # Shared utilities
├── state/                 # Session state management
├── validation/            # Input validation
├── monitoring/            # Performance monitoring
├── middleware/            # FastAPI middleware
└── health/               # Health check endpoints
```

**Testing Structure**
```
app/tests/
├── unit/                  # Unit tests (isolated)
├── integration/           # Integration tests (cross-component)
├── e2e/                  # End-to-end tests
├── fixtures/             # Test data and fixtures
└── performance/          # Performance and load tests
```

## Configuration Structure (`config/`)

**Environment Configurations**
- `development.yaml` - Local development settings
- `staging.yaml` - Staging environment settings  
- `production.yaml` - Production environment settings
- `testing.yaml` - Test environment settings
- `services.yaml` - Service-specific configurations
- `dependencies.yaml` - Dependency definitions

## Data Structure (`data/`)

**Pattern Library**
```
data/patterns/
├── APAT-*.json           # Agentic patterns (95-98% autonomy)
├── PAT-*.json            # Traditional patterns
└── TRAD-AUTO-*.json      # Traditional automation patterns
```

**Technology Catalog**
- `technologies.json` - Technology definitions and metadata
- `agentic_technologies.json` - AI/ML specific technologies
- `component_mapping_rules.json` - UI component mapping rules

## Naming Conventions

**Files & Directories**
- Use snake_case for Python files and directories
- Use kebab-case for configuration files
- Use UPPERCASE for constants and environment files

**Python Code**
- Classes: PascalCase (`PatternMatcher`, `LLMProvider`)
- Functions/methods: snake_case (`load_patterns`, `generate_response`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`, `DEFAULT_TIMEOUT`)
- Private members: leading underscore (`_internal_method`)

**Services & Components**
- Service classes end with "Service" (`RecommendationService`)
- Provider classes end with "Provider" (`OpenAIProvider`)
- Factory classes end with "Factory" (`LLMProviderFactory`)
- Exception classes end with "Error" (`ServiceNotFoundError`)

## Import Patterns

**Service Access**
```python
# Use service registry for dependency injection
from app.utils.imports import require_service, optional_service

# Required service (raises error if not available)
logger = require_service('logger', context='MyComponent')

# Optional service (returns None if not available)
cache = optional_service('cache', context='MyComponent')
```

**Module Organization**
- Keep imports at module level minimal
- Use lazy imports for heavy dependencies
- Group imports: stdlib, third-party, local
- Use absolute imports from app root

## File Organization Rules

**Single Responsibility**
- One primary class per file
- Related utilities in same module
- Separate interfaces from implementations

**Module Size**
- Keep modules under 500 lines
- Split large modules by functionality
- Use `__init__.py` for public API exposure

**Documentation**
- Docstrings for all public classes and methods
- README.md in each major directory
- Architecture docs in `docs/architecture/`