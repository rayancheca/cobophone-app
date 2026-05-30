import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import {
  BackBar,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Input,
  ListRow,
  Screen,
  Sheet,
  StaggerItem,
  Text,
} from '@/components/ui';
import { RepairTracker } from '@/components/repair/RepairTracker';
import { useDataStore } from '@/store/dataStore';
import { useRepairProgress } from '@/hooks/useRepairProgress';
import { contact } from '@/lib/contact';
import { actionIcon, deviceIcon } from '@/lib/iconography';
import { stageMeta } from '@/lib/stageMeta';
import { formatMadridDateTime, formatPrice } from '@/lib/format';
import type { BilingualText, Stage } from '@/types';

export default function AdminRepairDetail() {
  const theme = useTheme();
  const { t, language } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const repair = useDataStore((s) => s.repairs.find((r) => r.id === id));
  const progress = useRepairProgress(repair, 1000);

  const advanceStage = useDataStore((s) => s.advanceStage);
  const setHold = useDataStore((s) => s.setHold);
  const clearHold = useDataStore((s) => s.clearHold);
  const clearOverride = useDataStore((s) => s.clearOverride);
  const setPrice = useDataStore((s) => s.setPrice);
  const addNote = useDataStore((s) => s.addNote);
  const markCompleted = useDataStore((s) => s.markCompleted);

  const [holdOpen, setHoldOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(admin)/(tabs)/repairs'));

  if (!repair || !progress) {
    return (
      <Screen>
        <BackBar onBack={goBack} title={t('admin.repairDetail')} />
        <EmptyState icon="alert-circle-outline" title={t('errors.notFound')} actionLabel={t('common.back')} onAction={goBack} />
      </Screen>
    );
  }

  const scheduled = progress.scheduledStages;
  const nextStage: Stage =
    progress.currentStage === 'ready_for_pickup'
      ? 'completed'
      : scheduled[Math.min(scheduled.indexOf(progress.currentStage) + 1, scheduled.length - 1)] ?? 'completed';

  return (
    <Screen>
      <BackBar
        onBack={goBack}
        title={t('repairs.ticket', { id: repair.id })}
        right={
          <Badge
            label={t(`stages.${progress.currentStage}`)}
            tone={progress.isOnHold ? 'warning' : stageMeta[progress.currentStage].tone}
            dot
          />
        }
      />

      <View style={{ gap: theme.spacing.lg }}>
        {/* Customer */}
        <StaggerItem index={0}>
          <Card>
            <Text variant="overline" color="textMuted" uppercase style={{ marginBottom: theme.spacing.sm }}>
              {t('admin.customer')}
            </Text>
            <Text variant="heading">{repair.customerName}</Text>
            <Text variant="body" color="textMuted">
              {repair.customerPhone}
            </Text>
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button title={t('common.call')} size="sm" variant="secondary" fullWidth onPress={contact.call} />
              </View>
              <View style={{ flex: 1 }}>
                <Button title={t('common.whatsapp')} size="sm" variant="secondary" fullWidth onPress={contact.whatsapp} />
              </View>
            </View>
          </Card>
        </StaggerItem>

        {/* Device + tracker */}
        <StaggerItem index={1}>
          <Card glow>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginBottom: theme.spacing.md }}>
              <Icon name={deviceIcon[repair.deviceType]} size={26} color="primary" />
              <View style={{ flex: 1 }}>
                <Text variant="bodyMedium">
                  {repair.brand} {repair.model}
                </Text>
                <Text variant="caption" color="textMuted">
                  {t(`repairTypes.${repair.repairType}`)}
                </Text>
              </View>
              {progress.isOverridden ? <Badge label={t('admin.overrideActive')} tone="warning" /> : null}
            </View>
            <RepairTracker repair={repair} progress={progress} />
          </Card>
        </StaggerItem>

        {/* Controls */}
        <StaggerItem index={2}>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="overline" color="textMuted" uppercase>
              {t('admin.controls')}
            </Text>
            <View style={{ gap: theme.spacing.sm }}>
              {progress.currentStage !== 'completed' ? (
                <Button
                  title={t('admin.advanceTo', { stage: t(`stages.${nextStage}`) })}
                  fullWidth
                  leftIcon={<Icon name="skip-next" size={20} rawColor={theme.colors.textOnAccent} />}
                  onPress={() => advanceStage(repair.id)}
                />
              ) : null}

              <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                <View style={{ flex: 1 }}>
                  {progress.isOnHold ? (
                    <Button title={t('admin.clearHold')} size="sm" variant="secondary" fullWidth onPress={() => clearHold(repair.id)} />
                  ) : (
                    <Button title={t('admin.putOnHold')} size="sm" variant="secondary" fullWidth onPress={() => setHoldOpen(true)} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Button title={t('admin.editPrice')} size="sm" variant="secondary" fullWidth onPress={() => setPriceOpen(true)} />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <Button title={t('admin.addNote')} size="sm" variant="secondary" fullWidth onPress={() => setNoteOpen(true)} />
                </View>
                {progress.isOverridden ? (
                  <View style={{ flex: 1 }}>
                    <Button title={t('admin.clearOverride')} size="sm" variant="ghost" fullWidth onPress={() => clearOverride(repair.id)} />
                  </View>
                ) : null}
              </View>

              {progress.currentStage !== 'completed' ? (
                <Button title={t('admin.markCompleted')} variant="secondary" fullWidth onPress={() => markCompleted(repair.id)} />
              ) : null}
            </View>
          </View>
        </StaggerItem>

        {/* Schedule */}
        <StaggerItem index={3}>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="overline" color="textMuted" uppercase>
              {t('admin.schedule')}
            </Text>
            <Card padding="none" style={{ paddingHorizontal: theme.spacing.lg }}>
              {repair.schedule.map((entry) => (
                <ListRow
                  key={entry.stage}
                  icon={stageMeta[entry.stage].icon}
                  label={t(`stages.${entry.stage}`)}
                  value={formatMadridDateTime(new Date(entry.estimatedEnd), language)}
                  chevron={false}
                />
              ))}
            </Card>
          </View>
        </StaggerItem>

        {/* Notes */}
        <StaggerItem index={4}>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="overline" color="textMuted" uppercase>
              {t('admin.notes')}
            </Text>
            <Card>
              {repair.notes && repair.notes.length > 0 ? (
                <View style={{ gap: theme.spacing.md }}>
                  {repair.notes.map((note) => (
                    <View key={note.id} style={{ gap: 2 }}>
                      <Text variant="body">{note.text}</Text>
                      <Text variant="caption" color="textMuted">
                        {note.author} · {formatMadridDateTime(new Date(note.createdAt), language)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text variant="body" color="textMuted">
                  {t('admin.noNotes')}
                </Text>
              )}
            </Card>
          </View>
        </StaggerItem>
      </View>

      <HoldSheet
        visible={holdOpen}
        onClose={() => setHoldOpen(false)}
        onSave={(reason) => {
          setHold(repair.id, reason);
          setHoldOpen(false);
        }}
      />
      <PriceSheet
        visible={priceOpen}
        onClose={() => setPriceOpen(false)}
        onSave={(amount, diagnosis) => {
          setPrice(repair.id, { amount, currency: 'EUR', isDiagnosisRequired: diagnosis });
          setPriceOpen(false);
        }}
      />
      <NoteSheet
        visible={noteOpen}
        onClose={() => setNoteOpen(false)}
        onSave={(text) => {
          addNote(repair.id, text, t('admin.workshopAuthor'));
          setNoteOpen(false);
        }}
      />
    </Screen>
  );
}

function HoldSheet({ visible, onClose, onSave }: { visible: boolean; onClose: () => void; onSave: (r: BilingualText) => void }) {
  const { t } = useT();
  const [es, setEs] = useState('');
  const [en, setEn] = useState('');
  return (
    <Sheet visible={visible} onClose={onClose} title={t('admin.putOnHold')}>
      <Input label="Español" value={es} onChangeText={setEs} placeholder={t('admin.holdReasonPlaceholder')} multiline />
      <Input label="English" value={en} onChangeText={setEn} placeholder={t('admin.holdReasonPlaceholder')} multiline />
      <Button
        title={t('common.save')}
        fullWidth
        disabled={!es.trim() && !en.trim()}
        onPress={() => onSave({ es: es || en, en: en || es })}
      />
    </Sheet>
  );
}

function PriceSheet({
  visible,
  onClose,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  onSave: (amount: number | null, diagnosis: boolean) => void;
}) {
  const { t } = useT();
  const [amount, setAmount] = useState('');
  const [diagnosis, setDiagnosis] = useState(false);
  return (
    <Sheet visible={visible} onClose={onClose} title={t('admin.editPrice')}>
      <Input
        label={t('admin.priceAmount')}
        value={amount}
        onChangeText={setAmount}
        placeholder="0"
        keyboardType="numeric"
        editable={!diagnosis}
      />
      <Button
        title={diagnosis ? `✓ ${t('services.diagnosisRequired')}` : t('services.diagnosisRequired')}
        variant={diagnosis ? 'primary' : 'ghost'}
        fullWidth
        onPress={() => setDiagnosis((d) => !d)}
      />
      <Button
        title={t('common.save')}
        fullWidth
        onPress={() => onSave(diagnosis ? null : Number.parseFloat(amount) || null, diagnosis)}
      />
    </Sheet>
  );
}

function NoteSheet({ visible, onClose, onSave }: { visible: boolean; onClose: () => void; onSave: (t: string) => void }) {
  const { t } = useT();
  const [text, setText] = useState('');
  return (
    <Sheet visible={visible} onClose={onClose} title={t('admin.addNote')}>
      <Input value={text} onChangeText={setText} placeholder={t('admin.notePlaceholder')} multiline />
      <Button title={t('common.save')} fullWidth disabled={!text.trim()} onPress={() => onSave(text.trim())} />
    </Sheet>
  );
}
