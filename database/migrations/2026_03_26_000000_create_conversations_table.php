<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::create('conversations', function (Blueprint $table): void {
                $table->id();
                $table->string('conversation_type', 20);
                $table->string('title', 255)->nullable();
                $table->string('avatar_url', 500)->nullable();
                $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
                $table->unsignedBigInteger('owner_user_id')->nullable();
                $table->string('description', 500)->nullable();
                $table->unsignedBigInteger('last_message_id')->nullable();
                $table->dateTime('last_message_at', 3)->nullable();
                $table->unsignedInteger('member_count')->default(0);
                $table->boolean('is_encrypted')->default(false);
                $table->boolean('is_archived')->default(false);
                $table->boolean('is_deleted')->default(false);
                $table->dateTime('created_at', 3)->useCurrent();
                $table->dateTime('updated_at', 3)->useCurrent()->useCurrentOnUpdate();

                $table->foreign('owner_user_id')->references('id')->on('users')->nullOnDelete();
                $table->index(['conversation_type', 'updated_at'], 'idx_conversations_type_updated');
                $table->index('last_message_at', 'idx_conversations_last_message_at');
                $table->index('created_by', 'idx_conversations_created_by');
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE conversations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_type VARCHAR(20) NOT NULL,
  title VARCHAR(255) NULL,
  avatar_url VARCHAR(500) NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  owner_user_id BIGINT UNSIGNED NULL,
  description VARCHAR(500) NULL,
  last_message_id BIGINT UNSIGNED NULL,
  last_message_at DATETIME(3) NULL,
  member_count INT UNSIGNED NOT NULL DEFAULT 0,
  is_encrypted TINYINT(1) NOT NULL DEFAULT 0,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_conversations_type_updated (conversation_type, updated_at),
  KEY idx_conversations_last_message_at (last_message_at),
  KEY idx_conversations_created_by (created_by),
  CONSTRAINT chk_conversations_type CHECK (conversation_type IN ('direct', 'group')),
  CONSTRAINT fk_conversations_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_conversations_owner_user
    FOREIGN KEY (owner_user_id) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
