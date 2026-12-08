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
            Schema::create('user_devices', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('device_uuid', 100);
                $table->string('device_type', 20);
                $table->string('device_name', 100)->nullable();
                $table->string('push_token', 512)->nullable();
                $table->string('app_version', 50)->nullable();
                $table->string('os_version', 50)->nullable();
                $table->boolean('is_active')->default(true);
                $table->dateTime('last_active_at', 3)->nullable();
                $table->dateTime('created_at', 3)->useCurrent();
                $table->dateTime('updated_at', 3)->useCurrent()->useCurrentOnUpdate();

                $table->unique(['user_id', 'device_uuid'], 'uk_user_devices_user_device_uuid');
                $table->index('push_token', 'idx_user_devices_push_token');
                $table->index(['user_id', 'is_active'], 'idx_user_devices_user_active');
            });

            return;
        }

        DB::statement(<<<'SQL'
CREATE TABLE user_devices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  device_uuid VARCHAR(100) NOT NULL,
  device_type VARCHAR(20) NOT NULL,
  device_name VARCHAR(100) NULL,
  push_token VARCHAR(512) NULL,
  app_version VARCHAR(50) NULL,
  os_version VARCHAR(50) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_active_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_devices_user_device_uuid (user_id, device_uuid),
  KEY idx_user_devices_push_token (push_token(191)),
  KEY idx_user_devices_user_active (user_id, is_active),
  CONSTRAINT fk_user_devices_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('user_devices');
    }
};
