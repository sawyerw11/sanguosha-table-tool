import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealerPage } from './DealerPage';
import { getRoleForSeat, getTraitorSeatForCommander } from '../utils/random';
import { getCamp, isCommander, isTraitor } from '../utils/roles';

const title = '\u9f99\u864e\u5c06\u53d1\u724c\u5668';
const seedLabel = '\u5c40\u7801';
const seatThree = '3\u53f7\u4f4d';
const seatFour = '4\u53f7\u4f4d';
const viewRole = '\u67e5\u770b\u8eab\u4efd';
const identityCard = '\u8eab\u4efd\u724c';
const startGame = '\u5f00\u59cb\u6e38\u620f';
const deadButton = '\u6211\u5df2\u6b7b\u4ea1';
const confirmDeadButton = '\u786e\u8ba4\u9635\u4ea1\u516c\u5f00';
const confirmNewGameButton = '\u786e\u8ba4\u65b0\u5c40';
const reviewRoleButton = '\u518d\u6b21\u67e5\u770b\u8eab\u4efd';
const confirmReviewRoleButton = '\u786e\u8ba4\u67e5\u770b\u8eab\u4efd';
const hideRoleButton = '\u9690\u85cf\u8eab\u4efd';
const deadText = '\u5df2\u9635\u4ea1';
const newGame = '\u65b0\u7684\u4e00\u5c40';
const random = '\u968f\u673a';
const tapToFlip = '\u70b9\u51fb\u53cd\u8f6c';
const chooseSeatPrompt = '\u8bf7\u9009\u62e9\u5ea7\u4f4d';
const selectedSeatPrompt = '\u5df2\u9009\u62e9 3\u53f7\u4f4d\uff0c\u67e5\u770b\u8eab\u4efd\u540e\u9501\u5b9a\u5ea7\u4f4d';
const dragonCamp = '\u9f99\u9635\u8425';
const tigerCamp = '\u864e\u9635\u8425';
const traitorSeatLabel = '\u5185\u5978\u5ea7\u4f4d';
const countdownText = '5\u79d2\u540e\u81ea\u52a8\u9690\u85cf';

describe('DealerPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the mobile dealing flow and locks the selected seat', async () => {
    const user = userEvent.setup();
    render(<DealerPage />);

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(chooseSeatPrompt)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: identityCard })).not.toBeInTheDocument();

    const seedInput = screen.getByLabelText(seedLabel);
    expect(seedInput).toHaveAttribute('placeholder', '1-6\u4f4d\u6570\u5b57');
    await user.click(seedInput);
    expect(seedInput).toHaveValue('');
    await user.clear(seedInput);
    await user.type(seedInput, '483921abc7');
    expect(seedInput).toHaveValue('483921');
    await user.click(screen.getByRole('button', { name: random }));
    expect(seedInput).not.toHaveValue('483921');
    await user.clear(seedInput);
    await user.type(seedInput, '483921');
    await user.click(screen.getByRole('button', { name: seatThree }));
    expect(screen.getByText(selectedSeatPrompt)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: viewRole }));

    expect(seedInput).toBeDisabled();
    expect(screen.getByRole('button', { name: seatFour })).toBeDisabled();
    expect(screen.getByRole('button', { name: identityCard })).toBeInTheDocument();

    const role = getRoleForSeat('483921', 3);
    expect(screen.getByText(tapToFlip)).toBeInTheDocument();
    expect(screen.getAllByText(getCamp(role) === 'dragon' ? dragonCamp : tigerCamp).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: identityCard }));
    expect(screen.getByRole('button', { name: identityCard }).querySelector('.card-transform')).toHaveClass('card-open');
    expect(screen.getByText(role)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: startGame }));
    const cardButton = screen.getByRole('button', { name: identityCard });
    expect(cardButton).toBeDisabled();
    expect(cardButton.querySelector('.card-transform')).not.toHaveClass('card-open');
    expect(screen.getByText('\u5c40\u7801 483921')).toBeInTheDocument();
    expect(screen.getByText(seatThree)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: reviewRoleButton })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: reviewRoleButton }));
    expect(cardButton.querySelector('.card-transform')).not.toHaveClass('card-open');
    await user.click(screen.getByRole('button', { name: confirmReviewRoleButton }));
    expect(cardButton.querySelector('.card-transform')).toHaveClass('card-open');
    expect(screen.getByText(countdownText)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: hideRoleButton }));
    expect(cardButton.querySelector('.card-transform')).not.toHaveClass('card-open');

    await user.click(screen.getByRole('button', { name: newGame }));
    expect(JSON.parse(window.localStorage.getItem('sanguosha.longhu.playerState') ?? '{}')).toMatchObject({
      gameSeed: '483921',
      seat: 3
    });
    await user.click(screen.getByRole('button', { name: '\u53d6\u6d88' }));

    await user.click(screen.getByRole('button', { name: deadButton }));
    expect(JSON.parse(window.localStorage.getItem('sanguosha.longhu.playerState') ?? '{}')).toMatchObject({
      revealed: false,
      gameStarted: true
    });

    await user.click(screen.getByRole('button', { name: confirmDeadButton }));
    expect(screen.getByText(deadText)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('sanguosha.longhu.playerState') ?? '{}')).toMatchObject({
      gameSeed: '483921',
      seat: 3,
      role,
      revealed: true,
      gameStarted: true
    });

    await user.click(screen.getByRole('button', { name: newGame }));
    await user.click(screen.getByRole('button', { name: confirmNewGameButton }));
    expect(window.localStorage.getItem('sanguosha.longhu.playerState')).toBeNull();
  });

  it('shows the matching-side traitor seat on commander cards while viewing identity only', async () => {
    const user = userEvent.setup();
    const seed = '483921';
    const commanderSeat = Array.from({ length: 8 }, (_, index) => index + 1).find((seat) =>
      isCommander(getRoleForSeat(seed, seat))
    );
    expect(commanderSeat).toBeDefined();

    const commanderRole = getRoleForSeat(seed, commanderSeat!);
    const traitorSeat = getTraitorSeatForCommander(seed, commanderRole);
    const traitorRole = getRoleForSeat(seed, traitorSeat!);
    expect(traitorRole).toBe(commanderRole.startsWith('\u9f99') ? '\u9f99\u5185\u5978' : '\u864e\u5185\u5978');
    expect(isTraitor(traitorRole)).toBe(true);

    window.localStorage.setItem(
      'sanguosha.longhu.playerState',
      JSON.stringify({
        gameSeed: seed,
        seat: commanderSeat,
        role: commanderRole,
        revealed: false,
        gameStarted: false
      })
    );

    render(<DealerPage />);

    const traitorHint = `${traitorSeatLabel} ${traitorSeat}\u53f7\u4f4d`;
    const cardButton = screen.getByRole('button', { name: identityCard });
    expect(within(cardButton).getByText(traitorHint)).toBeInTheDocument();
    expect(screen.getAllByText(traitorHint)).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: startGame }));

    expect(screen.queryByText(traitorHint)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: reviewRoleButton }));
    await user.click(screen.getByRole('button', { name: confirmReviewRoleButton }));

    expect(screen.getByText(traitorHint)).toBeInTheDocument();
  });

  it('automatically hides a reviewed identity after five seconds', async () => {
    vi.useFakeTimers();
    const seed = '483921';
    const role = getRoleForSeat(seed, 3);

    window.localStorage.setItem(
      'sanguosha.longhu.playerState',
      JSON.stringify({
        gameSeed: seed,
        seat: 3,
        role,
        revealed: false,
        gameStarted: true
      })
    );

    render(<DealerPage />);

    const cardButton = screen.getByRole('button', { name: identityCard });
    fireEvent.click(screen.getByRole('button', { name: reviewRoleButton }));
    fireEvent.click(screen.getByRole('button', { name: confirmReviewRoleButton }));

    expect(cardButton.querySelector('.card-transform')).toHaveClass('card-open');

    await act(async () => {
      await Promise.resolve();
    });

    for (let index = 0; index < 5; index += 1) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
        await Promise.resolve();
      });
    }

    expect(cardButton.querySelector('.card-transform')).not.toHaveClass('card-open');
    expect(screen.getByRole('button', { name: reviewRoleButton })).toBeInTheDocument();
  });
});
