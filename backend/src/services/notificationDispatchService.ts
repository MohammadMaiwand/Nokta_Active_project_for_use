import { Notification } from '../models/Notification';

type DispatchChannel = 'in_app' | 'email' | 'sms';

type DispatchPayload = {
  title: string;
  message: string;
  recipientIds?: string[];
  recipientRoles?: string[];
  branchId?: string | null;
  channel?: DispatchChannel;
};

function hasEmailProvider() {
  return Boolean(process.env.EMAIL_PROVIDER_API_KEY);
}

function hasSmsProvider() {
  return Boolean(process.env.SMS_PROVIDER_API_KEY);
}

export class NotificationDispatchService {
  async send(payload: DispatchPayload) {
    const channel = payload.channel ?? 'in_app';
    if (channel === 'email') {
      if (!hasEmailProvider()) {
        return { delivered: false, channel, reason: 'email_provider_not_configured' };
      }
      return { delivered: false, channel, reason: 'email_provider_stub' };
    }
    if (channel === 'sms') {
      if (!hasSmsProvider()) {
        return { delivered: false, channel, reason: 'sms_provider_not_configured' };
      }
      return { delivered: false, channel, reason: 'sms_provider_stub' };
    }

    await Notification.create({
      title: payload.title,
      description: payload.message,
      message: payload.message,
      publishStatus: 'published',
      branchId: payload.branchId ?? null,
      recipientIds: payload.recipientIds ?? [],
      recipientRoles: payload.recipientRoles ?? []
    });
    return { delivered: true, channel: 'in_app' };
  }
}
