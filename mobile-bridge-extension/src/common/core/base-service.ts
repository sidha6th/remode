import { BaseDisposable } from './base-disposable';
import { LoggerService } from '../services/logger.service';

export abstract class BaseService extends BaseDisposable {
  protected readonly logger = LoggerService.instance;
}
