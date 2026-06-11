import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RoleCard } from './RoleCard';

const longhuCard = '\u9f99\u864e\u724c';
const identityCard = '\u8eab\u4efd\u724c';
const waitingCard = '\u5019\u573a\u724c';
const waitingCardNumbers = ['\u58f9', '\u8cb3', '\u53c3', '\u8086', '\u4f0d', '\u9678', '\u67d2', '\u634c'];
const chooseSeatPrompt = '\u8bf7\u9009\u62e9\u5ea7\u4f4d';
const selectedSeatPrompt = '\u5df2\u9009\u62e9 3\u53f7\u4f4d\uff0c\u67e5\u770b\u8eab\u4efd\u540e\u9501\u5b9a\u5ea7\u4f4d';
const dragonCamp = '\u9f99\u9635\u8425';
const tigerCamp = '\u864e\u9635\u8425';
const traitorHint = '\u5185\u5978\u5ea7\u4f4d 4\u53f7\u4f4d';

describe('RoleCard', () => {
  it('shows eight waiting cards and a seat prompt before a role exists', () => {
    const onFlip = vi.fn();

    render(
      <RoleCard
        role={null}
        seat={null}
        isOpen={false}
        isDead={false}
        isGameStarted={false}
        isFullscreen={false}
        onFlip={onFlip}
      />
    );

    expect(screen.getByText(chooseSeatPrompt)).toBeInTheDocument();
    expect(screen.getAllByTestId(waitingCard)).toHaveLength(8);
    waitingCardNumbers.forEach((number) => expect(screen.getByText(number)).toBeInTheDocument());
    expect(screen.queryByText(longhuCard)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: identityCard })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(chooseSeatPrompt));
    expect(onFlip).not.toHaveBeenCalled();
  });

  it('prompts the player to lock the selected seat before dealing', () => {
    render(
      <RoleCard
        role={null}
        seat={3}
        isOpen={false}
        isDead={false}
        isGameStarted={false}
        isFullscreen={false}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getByText(selectedSeatPrompt)).toBeInTheDocument();
    expect(screen.getAllByTestId(waitingCard)).toHaveLength(8);
  });

  it('shows the real camp on the card front for traitors', () => {
    render(
      <RoleCard
        role={'\u9f99\u5185\u5978'}
        seat={1}
        isOpen
        isDead={false}
        isGameStarted={false}
        isFullscreen={false}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getAllByText(longhuCard).length).toBeGreaterThan(0);
    expect(screen.getAllByText(tigerCamp).length).toBeGreaterThan(0);
  });

  it('uses the real camp on the back for tiger traitor', () => {
    render(
      <RoleCard
        role={'\u864e\u5185\u5978'}
        seat={1}
        isOpen={false}
        isDead={false}
        isGameStarted={false}
        isFullscreen={false}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getAllByText(longhuCard).length).toBeGreaterThan(0);
    expect(screen.getAllByText(dragonCamp).length).toBeGreaterThan(0);
  });

  it('uses the printed side color when a dragon traitor is dead and publicly revealed', () => {
    render(
      <RoleCard
        role={'\u9f99\u5185\u5978'}
        seat={1}
        isOpen
        isDead
        isGameStarted={false}
        isFullscreen={false}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: identityCard }).querySelector('.card-front')).toHaveClass('card-dragon');
  });

  it('uses the printed side color when a tiger traitor is dead and publicly revealed', () => {
    render(
      <RoleCard
        role={'\u864e\u5185\u5978'}
        seat={1}
        isOpen
        isDead
        isGameStarted={false}
        isFullscreen={false}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: identityCard }).querySelector('.card-front')).toHaveClass('card-tiger');
  });

  it('places a custom front hint in the flip-back area', () => {
    render(
      <RoleCard
        role={'\u9f99\u5e05'}
        seat={1}
        isOpen
        isDead={false}
        isGameStarted
        isFullscreen={false}
        frontHint={traitorHint}
        onFlip={vi.fn()}
      />
    );

    expect(screen.getByText(traitorHint)).toBeInTheDocument();
  });
});
