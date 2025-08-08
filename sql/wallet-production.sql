USE wallet_production;

CREATE TABLE IF NOT EXISTS `withdraw_tracking` (
  `tracking_id` bigint NOT NULL AUTO_INCREMENT,
  `currency_id` varchar(45) NOT NULL,
  `member_id` bigint NOT NULL,
  `amount` decimal(38,14) NOT NULL,
  `fee` varchar(45) DEFAULT NULL,
  `withdraw_id` bigint DEFAULT NULL,
  `withdraw_limit` text,
  `transfer` text,
  `ethfee` text,
  `peatio_withdraw` text,
  `other_error` text,
  `status` varchar(45) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`tracking_id`)
);
