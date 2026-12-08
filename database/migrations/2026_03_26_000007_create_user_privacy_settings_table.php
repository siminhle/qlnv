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
            Schema::create('user_privacy_settings', function (Blueprint $table): void {
                $table->foreignId('user_id')->primary()->constrained()->cascadeOnDelete();
                $table->boolean('allow_find_by_phone')->default(true);
                $table->boolean('allow_friend_request')->default(true);
                $table->boolean('auto_accept_contacts')->default(false);
                $table->dateTime('created_at', 3)->useCurrent();
                $table->dateTime('updated_at', 3)->useCurrent()->useCurrentOnUpdate();
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE user_privacy_settings (
  user_id BIGINT UNSIGNED NOT NULL,
  allow_find_by_phone TINYINT(1) NOT NULL DEFAULT 1,
  allow_friend_request TINYINT(1) NOT NULL DEFAULT 1,
  auto_accept_contacts TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  CONSTRAINT fk_ups_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('user_privacy_settings');
    }
};
