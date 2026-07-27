# Database Design — PromptVault

## ERD Diagram

```mermaid
erDiagram
    users ||--o| user_profiles : has
    users ||--o{ refresh_tokens : has
    users ||--o{ favorites : has
    users ||--o{ orders : places
    users ||--o{ reviews : writes
    users ||--o{ notifications : receives
    users ||--o{ user_product_access : has

    categories ||--o{ products : contains
    categories ||--o{ prompts : contains

    products ||--o{ product_media : has
    products ||--o{ product_resources : has
    products }o--o{ tags : tagged_with
    products ||--o{ favorites : favorited_by
    products ||--o{ order_items : ordered_in
    products ||--o{ reviews : reviewed_in
    products ||--o{ user_product_access : accessed_by

    prompts }o--o{ tags : tagged_with

    orders ||--o{ order_items : contains
    orders ||--o{ payments : paid_by
    orders ||--o{ user_product_access : grants
```

## Tables

### users
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| username | VARCHAR(50) | UNIQUE, NOT NULL |
| email | VARCHAR(100) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| role | ENUM(USER, ADMIN) | DEFAULT USER |
| status | ENUM(ACTIVE, INACTIVE, BANNED) | DEFAULT ACTIVE |
| email_verified | BOOLEAN | DEFAULT FALSE |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### user_profiles
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| user_id | BIGINT | FK → users, UNIQUE |
| full_name | VARCHAR(100) | |
| phone | VARCHAR(20) | |
| avatar_url | VARCHAR(500) | |
| date_of_birth | DATE | |

### refresh_tokens
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| user_id | BIGINT | FK → users |
| token | VARCHAR(500) | NOT NULL |
| device_info | VARCHAR(255) | |
| ip_address | VARCHAR(50) | |
| expires_at | TIMESTAMP | NOT NULL |
| is_revoked | BOOLEAN | DEFAULT FALSE |

### categories
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| name | VARCHAR(100) | NOT NULL |
| slug | VARCHAR(120) | UNIQUE |
| description | TEXT | |
| image_url | VARCHAR(500) | |
| display_order | INT | DEFAULT 0 |
| status | ENUM(ACTIVE, INACTIVE) | |

### tags
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| name | VARCHAR(50) | UNIQUE |
| slug | VARCHAR(60) | UNIQUE |

### products
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| category_id | BIGINT | FK → categories |
| created_by | BIGINT | FK → users |
| name | VARCHAR(255) | NOT NULL |
| slug | VARCHAR(280) | UNIQUE |
| short_description | VARCHAR(500) | |
| description | TEXT | |
| product_type | ENUM | NOT NULL |
| access_type | ENUM | DEFAULT ONE_TIME_PURCHASE |
| price | DECIMAL(12,2) | DEFAULT 0 |
| sale_price | DECIMAL(12,2) | |
| thumbnail_url | VARCHAR(500) | |
| demo_video_url | VARCHAR(500) | |
| version | VARCHAR(20) | |
| status | ENUM | DEFAULT DRAFT |
| view_count | INT | DEFAULT 0 |
| sold_count | INT | DEFAULT 0 |
| rating | DECIMAL(2,1) | DEFAULT 0 |
| review_count | INT | DEFAULT 0 |

### prompts
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| category_id | BIGINT | FK → categories |
| title | VARCHAR(255) | NOT NULL |
| slug | VARCHAR(280) | UNIQUE |
| description | TEXT | |
| prompt_content | TEXT | NOT NULL |
| negative_prompt | TEXT | |
| tool_name | VARCHAR(100) | |
| prompt_type | ENUM | NOT NULL |
| thumbnail_url | VARCHAR(500) | |
| status | ENUM | DEFAULT DRAFT |
| view_count | INT | DEFAULT 0 |
| copy_count | INT | DEFAULT 0 |

### orders
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| order_code | VARCHAR(20) | UNIQUE |
| user_id | BIGINT | FK → users |
| subtotal | DECIMAL(12,2) | |
| discount_amount | DECIMAL(12,2) | DEFAULT 0 |
| total_amount | DECIMAL(12,2) | |
| status | ENUM | DEFAULT PENDING |

### payments
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| order_id | BIGINT | FK → orders |
| payment_method | ENUM | |
| transaction_code | VARCHAR(100) | |
| idempotent_key | VARCHAR(100) | UNIQUE |
| amount | DECIMAL(12,2) | |
| payment_status | ENUM | DEFAULT PENDING |

### user_product_access
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| user_id | BIGINT | FK → users |
| product_id | BIGINT | FK → products |
| order_id | BIGINT | FK → orders |
| access_type | ENUM | |
| started_at | TIMESTAMP | |
| expired_at | TIMESTAMP | nullable |
| is_active | BOOLEAN | DEFAULT TRUE |
| | | UNIQUE(user_id, product_id) |

### reviews
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| user_id | BIGINT | FK → users |
| product_id | BIGINT | FK → products |
| rating | TINYINT | CHECK 1-5 |
| comment | TEXT | |
| status | ENUM | DEFAULT PENDING |
| | | UNIQUE(user_id, product_id) |

### articles
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| author_id | BIGINT | FK → users |
| title | VARCHAR(255) | |
| slug | VARCHAR(280) | UNIQUE |
| summary | VARCHAR(500) | |
| content | LONGTEXT | |
| thumbnail_url | VARCHAR(500) | |
| status | ENUM | |
| view_count | INT | |
| published_at | TIMESTAMP | |

### notifications
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK |
| user_id | BIGINT | FK → users |
| type | ENUM | |
| title | VARCHAR(255) | |
| message | TEXT | |
| is_read | BOOLEAN | DEFAULT FALSE |
| data | JSON | |
