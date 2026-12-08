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
            Schema::create('conversation_participants', function (Blueprint $table): void {
                $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('participant_role', 20)->default('member');
                $table->string('nickname', 100)->nullable();
                $table->dateTime('joined_at', 3)->useCurrent();
                $table->dateTime('left_at', 3)->nullable();
                $table->dateTime('removed_at', 3)->nullable();
                $table->unsignedBigInteger('last_read_message_id')->nullable();
                $table->dateTime('last_read_at', 3)->nullable();
                $table->unsignedBigInteger('last_delivered_message_id')->nullable();
                $table->dateTime('last_delivered_at', 3)->nullable();
                $table->dateTime('muted_until', 3)->nullable();
                $table->boolean('is_muted')->default(false);
                $table->boolean('is_pinned')->default(false);
                $table->boolean('is_archived')->default(false);
                $table->boolean('is_hidden')->default(false);
                $table->string('custom_conversation_name', 255)->nullable();
                $table->unsignedInteger('unread_count_cache')->default(0);
                $table->dateTime('created_at', 3)->useCurrent();
                $table->dateTime('updated_at', 3)->useCurrent()->useCurrentOnUpdate();

                $table->primary(['conversation_id', 'user_id']);
                $table->index(['user_id', 'left_at', 'removed_at'], 'idx_cp_user_active');
                $table->index(['user_id', 'is_pinned'], 'idx_cp_user_pinned');
                $table->index('last_read_message_id', 'idx_cp_last_read_message_id');
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE conversation_participants (
  conversation_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  participant_role VARCHAR(20) NOT NULL DEFAULT 'member',
  nickname VARCHAR(100) NULL,
  joined_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  left_at DATETIME(3) NULL,
  removed_at DATETIME(3) NULL,
  last_read_message_id BIGINT UNSIGNED NULL,
  last_read_at DATETIME(3) NULL,
  last_delivered_message_id BIGINT UNSIGNED NULL,
  last_delivered_at DATETIME(3) NULL,
  muted_until DATETIME(3) NULL,
  is_muted TINYINT(1) NOT NULL DEFAULT 0,
  is_pinned TINYINT(1) NOT NULL DEFAULT 0,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  is_hidden TINYINT(1) NOT NULL DEFAULT 0,
  custom_conversation_name VARCHAR(255) NULL,
  unread_count_cache INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (conversation_id, user_id),
  KEY idx_cp_user_active (user_id, left_at, removed_at),
  KEY idx_cp_user_pinned (user_id, is_pinned),
  KEY idx_cp_last_read_message_id (last_read_message_id),
  CONSTRAINT fk_cp_conversation
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_cp_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_cp_role CHECK (participant_role IN ('owner', 'admin', 'member'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('conversation_participants');
    }
};
