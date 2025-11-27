
export const getBotXML = (botId: string): string => {
  if (botId === '7_stairs_ai') {
    return `
<xml xmlns="http://www.w3.org/1999/xhtml" collection="false">
  <variables>
    <variable type="" id="stake">Stake</variable>
    <variable type="" id="martingale">Martingale Split</variable>
    <variable type="" id="take_profit">Take Profit</variable>
    <variable type="" id="stop_loss">Stop Loss</variable>
    <variable type="" id="text1">text1</variable>
    <variable type="" id="text2">text2</variable>
    <variable type="" id="text3">text3</variable>
    <variable type="" id="text4">text4</variable>
  </variables>
  <block type="trade_definition" x="0" y="0">
    <statement name="TRADE_OPTIONS">
      <block type="trade_definition_market" id="market_r25">
        <field name="MARKET_LIST">synthetic_index</field>
        <field name="SUBMARKET_LIST">random_index</field>
        <field name="SYMBOL_LIST">R_25</field>
        <next>
          <block type="trade_definition_tradetype" id="type_digit">
            <field name="TRADETYPECAT_LIST">digits</field>
            <field name="TRADETYPE_LIST">overunder</field>
            <next>
              <block type="trade_definition_contracttype" id="contract_under">
                <field name="TYPE_LIST">DIGITUNDER</field>
                <next>
                  <block type="trade_definition_candleinterval" id="candle_1m">
                    <field name="CANDLEINTERVAL_LIST">60</field>
                    <next>
                      <block type="trade_definition_restartbuysell" id="restart">
                        <field name="TIME_MACHINE_ENABLED">FALSE</field>
                        <next>
                          <block type="trade_definition_restartonerror" id="restart_error">
                            <field name="RESTARTONERROR">TRUE</field>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="INITIALIZATION">
      <block type="variables_set" id="set_stake">
        <field name="VAR" id="stake" variabletype="">Stake</field>
        <value name="VALUE">
          <block type="math_number" id="val_stake">
            <field name="NUM">0.5</field>
          </block>
        </value>
        <next>
          <block type="variables_set" id="set_martingale">
            <field name="VAR" id="martingale" variabletype="">Martingale</field>
            <value name="VALUE">
              <block type="math_number" id="val_martingale">
                <field name="NUM">3.0</field>
              </block>
            </value>
            <next>
              <block type="variables_set" id="set_tp">
                <field name="VAR" id="take_profit" variabletype="">Take Profit</field>
                <value name="VALUE">
                  <block type="math_number" id="val_tp">
                    <field name="NUM">5</field>
                  </block>
                </value>
                <next>
                  <block type="variables_set" id="set_sl">
                    <field name="VAR" id="stop_loss" variabletype="">Stop Loss</field>
                    <value name="VALUE">
                      <block type="math_number" id="val_sl">
                        <field name="NUM">50</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="SUBMARKET">
      <block type="trade_definition_tradeoptions" id="trade_opts">
        <value name="DURATION">
          <shadow type="math_number" id="dur_val">
            <field name="NUM">1</field>
          </shadow>
        </value>
        <value name="AMOUNT">
          <shadow type="math_number" id="amount_val">
            <field name="NUM">1</field>
          </shadow>
          <block type="variables_get" id="get_stake_trade">
            <field name="VAR" id="stake" variabletype="">Stake</field>
          </block>
        </value>
        <value name="PREDICTION">
          <shadow type="math_number" id="pred_val">
            <field name="NUM">7</field>
          </shadow>
        </value>
      </block>
    </statement>
  </block>
  <block type="before_purchase" id="strategy" x="0" y="500">
    <statement name="BEFOREPURCHASE_STACK">
      <block type="controls_if" id="check_condition">
        <value name="IF0">
          <block type="logic_compare" id="compare_digit">
            <field name="OP">GTE</field>
            <value name="A">
              <block type="last_digit" id="ld"></block>
            </value>
            <value name="B">
              <block type="math_number" id="trigger_val">
                <field name="NUM">7</field>
              </block>
            </value>
          </block>
        </value>
        <statement name="DO0">
          <block type="purchase" id="buy_under">
            <field name="PURCHASE_LIST">DIGITUNDER</field>
          </block>
        </statement>
      </block>
    </statement>
  </block>
  <block type="after_purchase" id="finish" x="0" y="800">
    <statement name="AFTERPURCHASE_STACK">
      <block type="controls_if" id="check_result">
        <mutation else="1"></mutation>
        <value name="IF0">
          <block type="contract_check_result" id="check_win">
            <field name="CHECK_RESULT">win</field>
          </block>
        </value>
        <statement name="DO0">
          <block type="variables_set" id="reset_stake">
            <field name="VAR" id="stake" variabletype="">Stake</field>
            <value name="VALUE">
              <block type="math_number" id="val_reset_stake">
                <field name="NUM">0.5</field>
              </block>
            </value>
          </block>
        </statement>
        <statement name="ELSE">
          <block type="variables_set" id="martingale_logic">
            <field name="VAR" id="stake" variabletype="">Stake</field>
            <value name="VALUE">
              <block type="math_arithmetic" id="math_martingale">
                <field name="OP">MULTIPLY</field>
                <value name="A">
                  <block type="variables_get" id="get_stake_martingale">
                    <field name="VAR" id="stake" variabletype="">Stake</field>
                  </block>
                </value>
                <value name="B">
                  <block type="variables_get" id="get_multiplier">
                    <field name="VAR" id="martingale" variabletype="">Martingale</field>
                  </block>
                </value>
              </block>
            </value>
          </block>
        </statement>
        <next>
          <block type="trade_again" id="trade_again"></block>
        </next>
      </block>
    </statement>
  </block>
</xml>
    `.trim();
  } 
  else if (botId === 'digit_diff_v1') {
    return `
<xml xmlns="http://www.w3.org/1999/xhtml" collection="false">
  <variables>
    <variable type="" id="stake">Stake</variable>
    <variable type="" id="martingale">Martingale</variable>
    <variable type="" id="take_profit">Take Profit</variable>
    <variable type="" id="stop_loss">Stop Loss</variable>
  </variables>
  <block type="trade_definition" x="0" y="0">
    <statement name="TRADE_OPTIONS">
      <block type="trade_definition_market" id="market_r100">
        <field name="MARKET_LIST">synthetic_index</field>
        <field name="SUBMARKET_LIST">random_index</field>
        <field name="SYMBOL_LIST">R_100</field>
        <next>
          <block type="trade_definition_tradetype" id="type_differs">
            <field name="TRADETYPECAT_LIST">digits</field>
            <field name="TRADETYPE_LIST">matchdiff</field>
            <next>
              <block type="trade_definition_contracttype" id="contract_diff">
                <field name="TYPE_LIST">DIGITDIFF</field>
                <next>
                  <block type="trade_definition_candleinterval" id="candle_default">
                    <field name="CANDLEINTERVAL_LIST">60</field>
                    <next>
                      <block type="trade_definition_restartbuysell" id="restart">
                        <field name="TIME_MACHINE_ENABLED">FALSE</field>
                        <next>
                          <block type="trade_definition_restartonerror" id="restart_error">
                            <field name="RESTARTONERROR">TRUE</field>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="INITIALIZATION">
      <block type="variables_set" id="set_stake">
        <field name="VAR" id="stake" variabletype="">Stake</field>
        <value name="VALUE">
          <block type="math_number" id="val_stake">
            <field name="NUM">0.35</field>
          </block>
        </value>
        <next>
          <block type="variables_set" id="set_martingale">
            <field name="VAR" id="martingale" variabletype="">Martingale</field>
            <value name="VALUE">
              <block type="math_number" id="val_martingale">
                <field name="NUM">11.0</field>
              </block>
            </value>
            <next>
              <block type="variables_set" id="set_tp">
                <field name="VAR" id="take_profit" variabletype="">Take Profit</field>
                <value name="VALUE">
                  <block type="math_number" id="val_tp">
                    <field name="NUM">10</field>
                  </block>
                </value>
                <next>
                  <block type="variables_set" id="set_sl">
                    <field name="VAR" id="stop_loss" variabletype="">Stop Loss</field>
                    <value name="VALUE">
                      <block type="math_number" id="val_sl">
                        <field name="NUM">50</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="SUBMARKET">
      <block type="trade_definition_tradeoptions" id="trade_opts">
        <value name="DURATION">
          <shadow type="math_number" id="dur_val">
            <field name="NUM">1</field>
          </shadow>
        </value>
        <value name="AMOUNT">
          <shadow type="math_number" id="amount_val">
            <field name="NUM">1</field>
          </shadow>
          <block type="variables_get" id="get_stake_trade">
            <field name="VAR" id="stake" variabletype="">Stake</field>
          </block>
        </value>
        <value name="PREDICTION">
          <shadow type="math_number" id="pred_val">
            <field name="NUM">0</field>
          </shadow>
        </value>
      </block>
    </statement>
  </block>
  <block type="before_purchase" id="strategy" x="0" y="500">
    <statement name="BEFOREPURCHASE_STACK">
      <block type="purchase" id="buy_diff">
        <field name="PURCHASE_LIST">DIGITDIFF</field>
      </block>
    </statement>
  </block>
  <block type="after_purchase" id="finish" x="0" y="800">
    <statement name="AFTERPURCHASE_STACK">
      <block type="controls_if" id="check_result">
        <mutation else="1"></mutation>
        <value name="IF0">
          <block type="contract_check_result" id="check_win">
            <field name="CHECK_RESULT">win</field>
          </block>
        </value>
        <statement name="DO0">
          <block type="variables_set" id="reset_stake">
            <field name="VAR" id="stake" variabletype="">Stake</field>
            <value name="VALUE">
              <block type="math_number" id="val_reset_stake">
                <field name="NUM">0.35</field>
              </block>
            </value>
          </block>
        </statement>
        <statement name="ELSE">
          <block type="variables_set" id="martingale_logic">
            <field name="VAR" id="stake" variabletype="">Stake</field>
            <value name="VALUE">
              <block type="math_arithmetic" id="math_martingale">
                <field name="OP">MULTIPLY</field>
                <value name="A">
                  <block type="variables_get" id="get_stake_martingale">
                    <field name="VAR" id="stake" variabletype="">Stake</field>
                  </block>
                </value>
                <value name="B">
                  <block type="variables_get" id="get_multiplier">
                    <field name="VAR" id="martingale" variabletype="">Martingale</field>
                  </block>
                </value>
              </block>
            </value>
          </block>
        </statement>
        <next>
          <block type="trade_again" id="trade_again"></block>
        </next>
      </block>
    </statement>
  </block>
</xml>
    `.trim();
  }
  return '';
};
