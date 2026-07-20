const cron = require('node-cron');
const { supabase } = require('../config/supabase');
const { notifyDisposisi, broadcastActivity } = require('./socket.service');

const activeJobs = new Map();

async function createAutomationRule(rule) {
  try {
    const { data, error } = await supabase
      .from('automation_rules')
      .insert([{
        name: rule.name,
        trigger: rule.trigger,
        action: rule.action,
        schedule: rule.schedule,
        enabled: true,
        created_at: new Date().toISOString(),
      }])
      .select('id')
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Failed to create automation rule:', err);
    return null;
  }
}

async function scheduleAutoDisposition() {
  try {
    const { data: suratBelumDisposisi } = await supabase
      .from('surat_masuk')
      .select('id, id_user_input')
      .eq('status_disposisi', 'belum')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (suratBelumDisposisi && suratBelumDisposisi.length > 0) {
      console.log(`[Automation] ${suratBelumDisposisi.length} surat belum disposisi, mengirim reminder...`);
      
      for (const surat of suratBelumDisposisi) {
        if (notifyDisposisi) {
          await notifyDisposisi(surat.id_user_input, surat.id, 'Reminder: Surat ini belum memiliki disposisi');
        }
      }
    }
  } catch (err) {
    console.error('Auto-disposition scheduler error:', err);
  }
}

async function scheduleApprovalReminder() {
  try {
    const { data: pendingApprovals } = await supabase
      .from('verifikasi_surat')
      .select('id, id_user_verifikator, id_surat_keluar')
      .eq('status_verifikasi', 'menunggu')
      .gte('created_at', new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString());

    if (pendingApprovals && pendingApprovals.length > 0) {
      console.log(`[Automation] ${pendingApprovals.length} approval pending, mengirim reminder...`);
      
      for (const approval of pendingApprovals) {
        if (notifyApproval) {
          await notifyApproval(approval.id_user_verifikator, approval.id_surat_keluar, 'pending');
        }
      }
    }
  } catch (err) {
    console.error('Approval reminder scheduler error:', err);
  }
}

function startSchedulers() {
  console.log('[Automation] Starting workflow schedulers...');

  const dispositionJob = cron.schedule('0 9 * * *', scheduleAutoDisposition);
  activeJobs.set('disposition-reminder', dispositionJob);
  console.log('[Automation] ✓ Disposition reminder scheduled (09:00 daily)');

  const approvalJob = cron.schedule('0 14 * * *', scheduleApprovalReminder);
  activeJobs.set('approval-reminder', approvalJob);
  console.log('[Automation] ✓ Approval reminder scheduled (14:00 daily)');
}

function stopSchedulers() {
  activeJobs.forEach((job, key) => {
    job.stop();
    console.log(`[Automation] Stopped job: ${key}`);
  });
  activeJobs.clear();
}

module.exports = {
  createAutomationRule,
  scheduleAutoDisposition,
  scheduleApprovalReminder,
  startSchedulers,
  stopSchedulers,
};
