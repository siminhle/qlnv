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
            Schema::create('messages', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
                $table->foreignId('sender_id')->constrained('users')->restrictOnDelete();
                $table->string('client_message_id', 100)->nullable();
                $table->string('message_type', 30)->default('text');
                $table->text('content')->nullable();
                $table->json('content_json')->nullable();
                $table->unsignedBigInteger('reply_to_message_id')->nullable();
                $table->unsignedBigInteger('forward_from_message_id')->nullable();
                $table->dateTime('sent_at', 3)->useCurrent();
                $table->dateTime('delivered_at', 3)->nullable();
                $table->dateTime('edited_at', 3)->nullable();
                $table->dateTime('deleted_for_everyone_at', 3)->nullable();
                $table->dateTime('sender_deleted_at', 3)->nullable();
                $table->string('message_status', 20)->default('sent');
                $table->boolean('has_attachments')->default(false);
                $table->json('metadata_json')->nullable();
                $table->dateTime('created_at', 3)->useCurrent();
                $table->dateTime('updated_at', 3)->useCurrent()->useCurrentOnUpdate();

                $table->foreign('reply_to_message_id')->references('id')->on('messages')->nullOnDelete();
                $table->foreign('forward_from_message_id')->references('id')->on('messages')->nullOnDelete();
                $table->unique(['sender_id', 'client_message_id'], 'uk_messages_client_message_id_sender');
                $table->index(['conversation_id', 'id'], 'idx_messages_conversation_id_id');
                $table->index(['conversation_id', 'sent_at'], 'idx_messages_conversation_sent_at');
                $table->index('sender_id', 'idx_messages_sender_id');
                $table->index('reply_to_message_id', 'idx_messages_reply_to');
                $table->index('forward_from_message_id', 'idx_messages_forward_from');
                $table->index(['conversation_id', 'deleted_for_everyone_at', 'id'], 'idx_messages_not_deleted');
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT UNSIGNED NOT NULL,
  sender_id BIGINT UNSIGNED NOT NULL,
  client_message_id VARCHAR(100) NULL,
  message_type VARCHAR(30) NOT NULL DEFAULT 'text',
  content TEXT NULL,
  content_json JSON NULL,
  reply_to_message_id BIGINT UNSIGNED NULL,
  forward_from_message_id BIGINT UNSIGNED NULL,
  sent_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  delivered_at DATETIME(3) NULL,
  edited_at DATETIME(3) NULL,
  deleted_for_everyone_at DATETIME(3) NULL,
  sender_deleted_at DATETIME(3) NULL,
  message_status VARCHAR(20) NOT NULL DEFAULT 'sent',
  has_attachments TINYINT(1) NOT NULL DEFAULT 0,
  metadata_json JSON NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_messages_client_message_id_sender (sender_id, client_message_id),
  KEY idx_messages_conversation_id_id (conversation_id, id DESC),
  KEY idx_messages_conversation_sent_at (conversation_id, sent_at DESC),
  KEY idx_messages_sender_id (sender_id),
  KEY idx_messages_reply_to (reply_to_message_id),
  KEY idx_messages_forward_from (forward_from_message_id),
  KEY idx_messages_not_deleted (conversation_id, deleted_for_everyone_at, id DESC),
  CONSTRAINT fk_messages_conversation
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender
    FOREIGN KEY (sender_id) REFERENCES users(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_messages_reply_to
    FOREIGN KEY (reply_to_message_id) REFERENCES messages(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_messages_forward_from
    FOREIGN KEY (forward_from_message_id) REFERENCES messages(id)
    ON DELETE SET NULL,
  CONSTRAINT chk_messages_type CHECK (
    message_type IN ('text', 'image', 'video', 'audio', 'file', 'sticker', 'system', 'call', 'location', 'contact')
  ),
  CONSTRAINT chk_messages_status CHECK (
    message_status IN ('sending', 'sent', 'failed')
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
