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
            Schema::create('direct_conversation_keys', function (Blueprint $table): void {
                $table->foreignId('user_low_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('user_high_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('conversation_id')->unique('uk_direct_conversation_id')->constrained()->cascadeOnDelete();
                $table->dateTime('created_at', 3)->useCurrent();

                $table->primary(['user_low_id', 'user_high_id']);
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE direct_conversation_keys (
  user_low_id BIGINT UNSIGNED NOT NULL,
  user_high_id BIGINT UNSIGNED NOT NULL,
  conversation_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_low_id, user_high_id),
  UNIQUE KEY uk_direct_conversation_id (conversation_id),
  CONSTRAINT fk_dck_user_low
    FOREIGN KEY (user_low_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_dck_user_high
    FOREIGN KEY (user_high_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_dck_conversation
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_dck_user_order CHECK (user_low_id < user_high_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('direct_conversation_keys');
    }
};
